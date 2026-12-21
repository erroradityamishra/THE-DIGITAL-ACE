import unittest
from unittest.mock import patch

import httpx

from app.core.config import settings
from app.services.mentor import GeminiMentorProvider, ProviderTimeout, ProviderUnavailable


RESOURCE = {
    'id': 'sqlbolt',
    'title': 'SQLBolt Learn SQL',
    'provider': 'SQLBolt',
    'skill_tags': ['sql'],
    'level': 'beginner',
    'format': 'interactive',
}


def gemini_response(text: str, status_code: int = 200) -> httpx.Response:
    return httpx.Response(
        status_code,
        json={
            'candidates': [{
                'content': {'parts': [{'text': text}]},
            }],
        },
    )


class GeminiMentorProviderTest(unittest.IsolatedAsyncioTestCase):
    async def test_retries_transient_provider_failure_once(self) -> None:
        attempts = 0
        request_headers = []

        def respond(request: httpx.Request) -> httpx.Response:
            nonlocal attempts
            attempts += 1
            request_headers.append((str(request.url), request.headers.get('x-goog-api-key')))
            if attempts == 1:
                return httpx.Response(503)
            return gemini_response('{"answer":"Use SELECT.","source_ids":["sqlbolt"],"confidence":"high"}')

        original_client = httpx.AsyncClient

        def client_factory(**kwargs):
            return original_client(transport=httpx.MockTransport(respond), **kwargs)

        with (
            patch.object(settings, 'gemini_api_key', 'test-key'),
            patch('app.services.mentor.httpx.AsyncClient', side_effect=client_factory),
        ):
            result = await GeminiMentorProvider().generate(
                message='How do I use SQL?', context=None, resources=[RESOURCE],
            )

        self.assertEqual(attempts, 2)
        self.assertEqual(result['source_ids'], ['sqlbolt'])
        self.assertTrue(all('test-key' not in url and key == 'test-key' for url, key in request_headers))

    async def test_does_not_retry_after_retry_budget_exhausted(self) -> None:
        attempts = 0

        def respond(request: httpx.Request) -> httpx.Response:
            nonlocal attempts
            attempts += 1
            raise httpx.ReadTimeout('timed out', request=request)

        original_client = httpx.AsyncClient

        def client_factory(**kwargs):
            return original_client(transport=httpx.MockTransport(respond), **kwargs)

        with (
            patch.object(settings, 'gemini_api_key', 'test-key'),
            patch('app.services.mentor.httpx.AsyncClient', side_effect=client_factory),
        ):
            with self.assertRaises(ProviderTimeout):
                await GeminiMentorProvider().generate(
                    message='How do I use SQL?', context=None, resources=[RESOURCE],
                )

        self.assertEqual(attempts, 2)

    async def test_reports_missing_server_side_api_key(self) -> None:
        with patch.object(settings, 'gemini_api_key', ''):
            with self.assertRaises(ProviderUnavailable):
                await GeminiMentorProvider().generate(
                    message='How do I use SQL?', context=None, resources=[RESOURCE],
                )


if __name__ == '__main__':
    unittest.main()
