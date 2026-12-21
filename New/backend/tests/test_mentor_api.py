import unittest
from unittest.mock import AsyncMock, patch

from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.api.routes.auth_context import get_bearer_token, get_current_user
from app.api.routes import mentor as mentor_route
from app.models.user import AuthenticatedUser

mentor_test_app = FastAPI()
mentor_test_app.include_router(mentor_route.router)
from app.services.mentor import ProviderError, ProviderTimeout


USER = AuthenticatedUser(id='11111111-1111-4111-8111-111111111111', email='student@example.com')
RESOURCES = [
    {
        'id': 'sqlbolt',
        'title': 'SQLBolt Learn SQL',
        'provider': 'SQLBolt',
        'canonical_url': 'https://sqlbolt.com/',
        'skill_tags': ['sql'],
        'goal_tags': ['data_analyst'],
        'level': 'beginner',
        'format': 'interactive',
        'is_free': True,
        'estimated_hours': 10,
        'status': 'active',
        'last_verified_at': '2026-12-21',
        'content_snippet': 'SQLBolt is a series of interactive lessons and exercises to learn SQL in your browser.',
    },
    {
        'id': 'react',
        'title': 'Learn React',
        'provider': 'React',
        'canonical_url': 'https://react.dev/learn',
        'skill_tags': ['react'],
        'goal_tags': ['web_developer'],
        'level': 'intermediate',
        'format': 'course',
        'is_free': True,
        'estimated_hours': 12,
        'status': 'active',
        'last_verified_at': '2026-12-21',
        'content_snippet': 'React apps are made out of components. A component is a piece of the UI that has its own logic and appearance.',
    },
]


class MentorApiTest(unittest.TestCase):
    def setUp(self) -> None:
        self.client = TestClient(mentor_test_app)
        mentor_test_app.dependency_overrides[get_current_user] = lambda: USER
        mentor_test_app.dependency_overrides[get_bearer_token] = lambda: 'token-123'
        mentor_route._requests_by_user.clear()
        self.data_client = AsyncMock()
        self.data_client.select = AsyncMock(return_value=RESOURCES)
        self.provider = AsyncMock()
        self.provider.generate = AsyncMock(return_value={
            'answer': 'Start with SELECT and filtering. See SQLBolt.',
            'source_ids': ['sqlbolt'],
            'confidence': 'high',
        })

    def tearDown(self) -> None:
        mentor_test_app.dependency_overrides.clear()
        mentor_route._requests_by_user.clear()

    def _post(self, payload=None):
        with (
            patch('app.api.routes.mentor.SupabaseDataClient', return_value=self.data_client),
            patch('app.api.routes.mentor.GeminiMentorProvider', return_value=self.provider),
        ):
            return self.client.post(
                '/api/mentor/chat',
                json={'message': 'How do I learn SQL?'} if payload is None else payload,
                headers={'Authorization': 'Bearer token-123'},
            )

    def test_returns_grounded_answer_with_catalogue_source(self) -> None:
        response = self._post()

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {
            'answer': 'Start with SELECT and filtering. See SQLBolt.',
            'sources': [{
                'id': 'sqlbolt',
                'title': 'SQLBolt Learn SQL',
                'provider': 'SQLBolt',
                'url': 'https://sqlbolt.com/',
            }],
            'confidence': 'high',
        })
        self.assertEqual(self.data_client.select.await_args.args, ('resources',))
        params = self.data_client.select.await_args.kwargs['params']
        self.assertEqual(params['status'], 'eq.active')
        self.assertIn('last_verified_at', params['select'])
        self.assertIn('content_snippet', params['select'])
        self.provider.generate.assert_awaited_once()
        self.assertEqual(self.provider.generate.await_args.kwargs['resources'][0]['id'], 'sqlbolt')
        self.assertEqual(
            self.provider.generate.await_args.kwargs['resources'][0]['content_snippet'],
            RESOURCES[0]['content_snippet'],
        )
        self.assertNotEqual(self.provider.generate.await_args.kwargs.get('user_id'), str(USER.id))

    def test_returns_provider_abstention_without_an_ungrounded_claim(self) -> None:
        self.provider.generate.return_value = {
            'answer': 'I cannot confirm that from the supplied context.',
            'source_ids': ['sqlbolt'],
            'confidence': 'low',
        }

        response = self._post({'message': 'What is SQLBolt’s refund policy?'})

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['answer'], 'I cannot confirm that from the supplied context.')
        self.assertEqual(response.json()['confidence'], 'low')
        self.assertEqual([source['id'] for source in response.json()['sources']], ['sqlbolt'])

    def test_does_not_send_stale_unverified_or_unparseable_resources_to_provider(self) -> None:
        self.data_client.select.return_value = [
            {**RESOURCES[0], 'id': 'stale-sql', 'last_verified_at': '2025-12-20'},
            {**RESOURCES[0], 'id': 'unverified-sql', 'last_verified_at': None},
            {**RESOURCES[0], 'id': 'bad-date-sql', 'last_verified_at': 'not-a-date'},
        ]

        response = self._post()

        self.assertEqual(response.status_code, 503)
        self.provider.generate.assert_not_awaited()

    def test_requires_verified_authentication(self) -> None:
        mentor_test_app.dependency_overrides.clear()

        response = self.client.post('/api/mentor/chat', json={'message': 'SQL help'})

        self.assertEqual(response.status_code, 401)

    def test_rejects_unbounded_or_blank_message(self) -> None:
        for message in ('   ', 'x' * 1001):
            with self.subTest(message_length=len(message)):
                response = self._post({'message': message})
                self.assertEqual(response.status_code, 422)

    def test_rejects_unapproved_model_source_id(self) -> None:
        self.provider.generate.return_value = {
            'answer': 'Try this resource.',
            'source_ids': ['not-in-catalogue'],
            'confidence': 'high',
        }

        response = self._post()

        self.assertEqual(response.status_code, 502)
        self.assertEqual(response.json()['detail'], 'Mentor returned an invalid answer')

    def test_rejects_unapproved_url_in_model_answer(self) -> None:
        self.provider.generate.return_value = {
            'answer': 'Visit https://attacker.example/ for more.',
            'source_ids': ['sqlbolt'],
            'confidence': 'high',
        }

        response = self._post()

        self.assertEqual(response.status_code, 502)
        self.assertEqual(response.json()['detail'], 'Mentor returned an invalid answer')

    def test_rejects_unapproved_markdown_link(self) -> None:
        self.provider.generate.return_value = {
            'answer': '[More](javascript:alert(1))',
            'source_ids': ['sqlbolt'],
            'confidence': 'high',
        }

        response = self._post()

        self.assertEqual(response.status_code, 502)

    def test_accepts_bounded_optional_context(self) -> None:
        response = self._post({
            'message': 'How can I practice SQL?',
            'context': {
                'goal': 'data_analyst',
                'current_level': 'beginner',
                'known_skills': ['spreadsheets'],
            },
        })

        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.provider.generate.await_args.kwargs['context'].goal, 'data_analyst')

    def test_rejects_untrusted_identity_and_unknown_context_fields(self) -> None:
        for payload in (
            {'message': 'SQL help', 'user_id': 'someone-else'},
            {'message': 'SQL help', 'context': {'user_id': 'someone-else'}},
        ):
            with self.subTest(payload=payload):
                response = self._post(payload)
                self.assertEqual(response.status_code, 422)

    def test_returns_unavailable_when_no_relevant_approved_catalogue_record(self) -> None:
        self.data_client.select.return_value = [
            {**RESOURCES[0], 'status': 'inactive'},
        ]

        response = self._post()

        self.assertEqual(response.status_code, 503)
        self.provider.generate.assert_not_awaited()

    def test_ignores_malformed_catalogue_urls_and_tags(self) -> None:
        self.data_client.select.return_value = [
            {**RESOURCES[0], 'canonical_url': 'https://[bad'},
            {**RESOURCES[0], 'id': 'bad-tags', 'canonical_url': 'https://example.com/sql', 'goal_tags': None},
        ]

        response = self._post()

        self.assertEqual(response.status_code, 503)
        self.provider.generate.assert_not_awaited()

    def test_returns_provider_timeout_gracefully(self) -> None:
        self.provider.generate.side_effect = ProviderTimeout()

        response = self._post()

        self.assertEqual(response.status_code, 504)
        self.assertEqual(response.json()['detail'], 'Mentor provider timed out')

    def test_returns_provider_error_gracefully(self) -> None:
        self.provider.generate.side_effect = ProviderError()

        response = self._post()

        self.assertEqual(response.status_code, 502)
        self.assertEqual(response.json()['detail'], 'Mentor provider unavailable')

    def test_rate_limits_each_authenticated_user(self) -> None:
        responses = [self._post() for _ in range(6)]

        self.assertEqual([response.status_code for response in responses], [200] * 5 + [429])
        self.assertEqual(responses[-1].json()['detail'], 'Mentor rate limit exceeded')


if __name__ == '__main__':
    unittest.main()
