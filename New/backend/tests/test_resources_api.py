import unittest
from datetime import date, datetime, timedelta, timezone
from unittest.mock import AsyncMock, patch

from fastapi.testclient import TestClient

from app.api.routes.auth_context import get_bearer_token, get_current_user
from app.main import app
from app.models.user import AuthenticatedUser


USER = AuthenticatedUser(id='11111111-1111-4111-8111-111111111111', email='student@example.com')


def utc_today() -> date:
    return datetime.now(timezone.utc).date()


def resource(resource_id='resource-1', **overrides):
    return {
        'id': resource_id,
        'title': 'SQLBolt — Learn SQL',
        'provider': 'SQLBolt',
        'canonical_url': 'https://sqlbolt.com/',
        'skill_tags': ['sql'],
        'goal_tags': ['data_analyst'],
        'level': 'beginner',
        'format': 'interactive',
        'is_free': True,
        'estimated_hours': 10,
        'status': 'active',
        'last_verified_at': utc_today().isoformat(),
        **overrides,
    }


class ResourcesApiTest(unittest.TestCase):
    def setUp(self) -> None:
        self.client = TestClient(app)
        app.dependency_overrides[get_current_user] = lambda: USER
        app.dependency_overrides[get_bearer_token] = lambda: 'token-123'

    def tearDown(self) -> None:
        app.dependency_overrides.clear()

    def _get(self, rows, query=''):
        mock_client = AsyncMock()
        mock_client.select = AsyncMock(return_value=rows)
        with patch('app.api.routes.resources.SupabaseDataClient', return_value=mock_client):
            response = self.client.get(f'/api/resources{query}', headers={'Authorization': 'Bearer token-123'})
        return response, mock_client

    def test_requires_authentication(self) -> None:
        app.dependency_overrides.clear()

        response = self.client.get('/api/resources')

        self.assertEqual(response.status_code, 401)

    def test_returns_approved_resources_with_library_metadata(self) -> None:
        response, mock_client = self._get([
            resource(),
            resource('inactive', status='inactive'),
            resource('unverified', last_verified_at=None),
            resource('stale', last_verified_at=(utc_today() - timedelta(days=366)).isoformat()),
        ])

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.json()), 1)
        self.assertEqual(response.json()[0], {
            'id': 'resource-1',
            'title': 'SQLBolt — Learn SQL',
            'provider': 'SQLBolt',
            'canonical_url': 'https://sqlbolt.com/',
            'skill_tags': ['sql'],
            'goal_tags': ['data_analyst'],
            'level': 'beginner',
            'format': 'interactive',
            'cost': 'free',
            'estimated_hours': 10,
            'last_verified_at': utc_today().isoformat(),
        })
        self.assertEqual(mock_client.select.await_args.args, ('resources',))
        self.assertEqual(mock_client.select.await_args.kwargs['params']['status'], 'eq.active')

    def test_filters_by_topic_skill_level_format_and_cost(self) -> None:
        rows = [
            resource(),
            resource('web', goal_tags=['web_developer'], skill_tags=['javascript']),
            resource('advanced', level='advanced'),
            resource('article', format='article'),
            resource('paid', is_free=False),
        ]
        cases = [
            ('topic', 'web_developer', ['web']),
            ('skill', 'javascript', ['web']),
            ('level', 'advanced', ['advanced']),
            ('format', 'article', ['article']),
            ('cost', 'paid', ['paid']),
            ('cost', 'free', ['resource-1', 'web', 'advanced', 'article']),
        ]
        for field, value, expected_ids in cases:
            with self.subTest(field=field, value=value):
                response, _ = self._get(rows, f'?{field}={value}')
                self.assertEqual(response.status_code, 200)
                self.assertEqual([row['id'] for row in response.json()], expected_ids)

    def test_filters_can_be_combined_and_empty_results_are_an_empty_list(self) -> None:
        rows = [resource(), resource('paid', is_free=False)]

        response, _ = self._get(rows, '?topic=data_analyst&skill=sql&level=beginner&format=interactive&cost=free')
        empty_response, _ = self._get(rows, '?skill=python')

        self.assertEqual([row['id'] for row in response.json()], ['resource-1'])
        self.assertEqual(empty_response.status_code, 200)
        self.assertEqual(empty_response.json(), [])

    def test_rejects_malformed_filter_values(self) -> None:
        for query in ('?topic=unknown', '?level=expert', '?format=pdf', '?cost=cheap', '?skill=bad%20skill'):
            with self.subTest(query=query):
                response, _ = self._get([resource()], query)
                self.assertEqual(response.status_code, 422)

    def test_malformed_catalogue_rows_return_safe_bad_gateway(self) -> None:
        malformed_rows = [
            resource('bad-tags', skill_tags=None),
            resource('bad-cost', is_free='free'),
            resource('bad-time', estimated_hours=0),
            resource('bad-url', canonical_url='javascript:alert(1)'),
            resource('bad-url-host', canonical_url='https://[bad'),
            resource('bad-date', last_verified_at='not-a-date'),
        ]
        for row in malformed_rows:
            with self.subTest(row=row['id']):
                response, _ = self._get([row])
                self.assertEqual(response.status_code, 502)
                self.assertEqual(response.json()['detail'], 'Invalid resources response')

    def test_supabase_error_is_returned_without_backend_detail(self) -> None:
        mock_client = AsyncMock()
        from fastapi import HTTPException

        mock_client.select = AsyncMock(side_effect=HTTPException(status_code=502, detail='private backend response'))
        with patch('app.api.routes.resources.SupabaseDataClient', return_value=mock_client):
            response = self.client.get('/api/resources', headers={'Authorization': 'Bearer token-123'})

        self.assertEqual(response.status_code, 502)
        self.assertNotIn('private backend response', response.text)


if __name__ == '__main__':
    unittest.main()
