import unittest
from unittest.mock import AsyncMock, Mock, patch

from fastapi.testclient import TestClient

from app.core.config import settings
from app.main import app


def fake_response(status_code: int, payload: dict) -> Mock:
    response = Mock()
    response.status_code = status_code
    response.json.return_value = payload
    return response


class AuthContextTest(unittest.TestCase):
    def test_missing_token_returns_401(self) -> None:
        response = TestClient(app).get('/api/auth/me')

        self.assertEqual(response.status_code, 401)

    def test_forged_token_returns_401(self) -> None:
        upstream = AsyncMock(return_value=fake_response(401, {}))
        with (
            patch.object(settings, 'supabase_url', 'https://example.supabase.co'),
            patch.object(settings, 'supabase_anon_key', 'test-anon-key'),
            patch(
                'app.api.routes.auth_context.httpx.AsyncClient.get',
                new=upstream,
            ),
        ):
            response = TestClient(app).get('/api/auth/me', headers={'Authorization': 'Bearer forged'})

        self.assertEqual(response.status_code, 401)
        upstream.assert_awaited_once()

    def test_valid_token_returns_verified_user(self) -> None:
        user = {'id': '11111111-1111-4111-8111-111111111111', 'email': 'student@example.com'}
        with (
            patch.object(settings, 'supabase_url', 'https://example.supabase.co'),
            patch.object(settings, 'supabase_anon_key', 'test-anon-key'),
            patch(
                'app.api.routes.auth_context.httpx.AsyncClient.get',
                new=AsyncMock(return_value=fake_response(200, user)),
            ),
        ):
            response = TestClient(app).get('/api/auth/me', headers={'Authorization': 'Bearer valid'})

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), user)


if __name__ == '__main__':
    unittest.main()
