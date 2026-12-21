import unittest
from unittest.mock import AsyncMock, patch

from fastapi.testclient import TestClient

from app.api.routes.auth_context import get_bearer_token, get_current_user
from app.main import app
from app.models.user import AuthenticatedUser


USER = AuthenticatedUser(id='11111111-1111-4111-8111-111111111111', email='student@example.com')
PROFILE_ROW = {'id': '22222222-2222-4222-8222-222222222222', 'auth_user_id': str(USER.id)}
PREF_ROW = {
    'id': '33333333-3333-4333-8333-333333333333',
    'profile_id': PROFILE_ROW['id'],
    'goal': 'data_analyst',
    'current_level': 'beginner',
    'known_skills': ['sql'],
    'weekly_hours': 5,
    'format': 'video',
    'language': 'en',
    'budget': 'free_only',
}
TEMPLATES = [
    {'id': 't1', 'goal_key': 'data_analyst', 'title': 'Data Analyst'},
    {'id': 't2', 'goal_key': 'web_developer', 'title': 'Web Developer'},
]
STEPS = [
    {'id': 's1', 'template_id': 't1', 'skill_key': 'spreadsheet-fundamentals', 'title': 'Spreadsheet Fundamentals', 'sequence_no': 1},
    {'id': 's2', 'template_id': 't1', 'skill_key': 'sql', 'title': 'SQL', 'sequence_no': 2},
    {'id': 's3', 'template_id': 't2', 'skill_key': 'html-css', 'title': 'HTML and CSS', 'sequence_no': 1},
]


def resource(resource_id, goal, skill, **overrides):
    return {
        'id': resource_id,
        'title': resource_id,
        'provider': 'Example',
        'canonical_url': f'https://example.com/{resource_id}',
        'skill_tags': [skill],
        'goal_tags': [goal],
        'level': 'beginner',
        'format': 'video',
        'is_free': True,
        'estimated_hours': 5,
        'status': 'active',
        'last_verified_at': '2026-12-21',
        **overrides,
    }


RESOURCES = [
    resource('analyst-good', 'data_analyst', 'spreadsheet-fundamentals'),
    resource('analyst-lower', 'data_analyst', 'sql', format='article'),
    resource('web-only', 'web_developer', 'html-css'),
    resource('analyst-paid', 'data_analyst', 'sql', is_free=False),
    resource('analyst-stale', 'data_analyst', 'sql', last_verified_at='2024-01-01'),
]


def make_select(*, profile_rows=None, pref_rows=None, template_rows=TEMPLATES, step_rows=STEPS, resource_rows=RESOURCES):
    async def select(table, *, params=None, single=False):
        if table == 'profiles':
            rows = profile_rows or []
        elif table == 'student_preferences':
            rows = pref_rows or []
        elif table == 'roadmap_templates':
            rows = template_rows
        elif table == 'roadmap_steps':
            rows = step_rows
        elif table == 'resources':
            rows = resource_rows
        else:
            raise AssertionError(f'unexpected table {table}')
        return (rows[0] if rows else {}) if single else rows

    return AsyncMock(side_effect=select)


class RecommendationsApiTest(unittest.TestCase):
    def setUp(self) -> None:
        self.client = TestClient(app)
        app.dependency_overrides[get_current_user] = lambda: USER
        app.dependency_overrides[get_bearer_token] = lambda: 'token-123'

    def tearDown(self) -> None:
        app.dependency_overrides.clear()

    def _get_with_rows(self, **row_overrides):
        mock_client = AsyncMock()
        rows = {'profile_rows': [PROFILE_ROW], 'pref_rows': [PREF_ROW]}
        rows.update(row_overrides)
        mock_client.select = make_select(**rows)
        with patch('app.api.routes.recommendations.SupabaseDataClient', return_value=mock_client):
            return self.client.get('/api/recommendations', headers={'Authorization': 'Bearer token-123'})

    def test_requires_authentication(self) -> None:
        app.dependency_overrides.clear()

        response = self.client.get('/api/recommendations')

        self.assertEqual(response.status_code, 401)

    def test_returns_not_found_without_saved_profile(self) -> None:
        mock_client = AsyncMock()
        mock_client.select = make_select(profile_rows=[], pref_rows=[])
        with patch('app.api.routes.recommendations.SupabaseDataClient', return_value=mock_client):
            response = self.client.get('/api/recommendations', headers={'Authorization': 'Bearer token-123'})

        self.assertEqual(response.status_code, 404)

    def test_returns_not_found_without_saved_preferences(self) -> None:
        mock_client = AsyncMock()
        mock_client.select = make_select(profile_rows=[PROFILE_ROW], pref_rows=[])
        with patch('app.api.routes.recommendations.SupabaseDataClient', return_value=mock_client):
            response = self.client.get('/api/recommendations', headers={'Authorization': 'Bearer token-123'})

        self.assertEqual(response.status_code, 404)

    def test_malformed_saved_preferences_return_bad_gateway(self) -> None:
        malformed_preferences = {'id': PREF_ROW['id'], 'profile_id': PROFILE_ROW['id'], 'goal': 'unsupported'}
        response = self._get_with_rows(pref_rows=[malformed_preferences])

        self.assertEqual(response.status_code, 502)
        self.assertEqual(response.json()['detail'], 'Invalid saved preferences response')

    def test_malformed_catalog_rows_return_bad_gateway(self) -> None:
        cases = [
            ('null templates', {'template_rows': None}),
            ('non-dict template row', {'template_rows': [None]}),
            ('missing template id', {'template_rows': [{'goal_key': 'data_analyst', 'title': 'Data Analyst'}]}),
            ('invalid template id', {'template_rows': [{'id': None, 'goal_key': 'data_analyst', 'title': 'Data Analyst'}]}),
            ('missing template goal', {'template_rows': [{'id': 't1', 'title': 'Data Analyst'}]}),
            ('invalid template goal', {'template_rows': [{'id': 't1', 'goal_key': None, 'title': 'Data Analyst'}]}),
            ('missing template title', {'template_rows': [{'id': 't1', 'goal_key': 'data_analyst'}]}),
            ('invalid template title', {'template_rows': [{'id': 't1', 'goal_key': 'data_analyst', 'title': None}]}),
            ('null steps', {'step_rows': None}),
            ('non-numeric step sequence', {'step_rows': [{**STEPS[0], 'sequence_no': 'first'}]}),
            ('null resources', {'resource_rows': None}),
            ('non-list resource goal tags', {'resource_rows': [resource('bad-tags', 'data_analyst', 'sql', goal_tags=None)]}),
        ]
        for name, row_overrides in cases:
            with self.subTest(name=name):
                response = self._get_with_rows(**row_overrides)
                self.assertEqual(response.status_code, 502)

    def test_nonmatching_goal_resource_remains_eligible_with_zero_goal_points(self) -> None:
        mock_client = AsyncMock()
        mock_client.select = make_select(profile_rows=[PROFILE_ROW], pref_rows=[PREF_ROW])
        with patch('app.api.routes.recommendations.SupabaseDataClient', return_value=mock_client):
            response = self.client.get('/api/recommendations', headers={'Authorization': 'Bearer token-123'})

        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(body['goal'], 'data_analyst')
        self.assertEqual(body['template']['id'], 't1')
        self.assertEqual(body['template']['title'], 'Data Analyst')
        self.assertEqual([step['skill_key'] for step in body['template']['steps']], ['spreadsheet-fundamentals', 'sql'])
        self.assertEqual([item['id'] for item in body['items']], ['analyst-good', 'analyst-lower', 'web-only'])
        web_only = body['items'][2]
        self.assertEqual(web_only['breakdown']['goal'], 0)
        self.assertEqual(web_only['score'], 50)
        item = body['items'][0]
        self.assertEqual(
            set(item),
            {
                'id', 'title', 'provider', 'canonical_url', 'level', 'format',
                'is_free', 'estimated_hours', 'score', 'breakdown', 'reasons',
            },
        )
        self.assertEqual(list(item['breakdown']), ['goal', 'skill_gap', 'level', 'time', 'format', 'budget'])
        self.assertEqual(item['breakdown'], {
            'goal': 25, 'skill_gap': 25, 'level': 20, 'time': 15, 'format': 10, 'budget': 5,
        })
        self.assertEqual(item['score'], 100)
        self.assertEqual(item['reasons'], [
            'Matches your Data Analyst goal',
            "Covers Spreadsheet Fundamentals, which you haven't marked as known",
            'Matches your beginner level',
            'Fits within your weekly time budget',
            'Matches your preferred video format',
            'Free resource',
        ])
        self.assertTrue(body['generated_at'].endswith('+00:00'))


if __name__ == '__main__':
    unittest.main()
