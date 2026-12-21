import unittest
from unittest.mock import AsyncMock, patch

from fastapi import HTTPException
from fastapi.testclient import TestClient

from app.api.routes.auth_context import get_bearer_token, get_current_user
from app.main import app
from app.models.user import AuthenticatedUser


USER = AuthenticatedUser(id='11111111-1111-4111-8111-111111111111', email='student@example.com')
PROFILE_ROW = {'id': '22222222-2222-4222-8222-222222222222', 'auth_user_id': str(USER.id), 'display_name': None, 'course': None}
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
    {'id': 't1', 'goal_key': 'data_analyst'},
    {'id': 't2', 'goal_key': 'web_developer'},
]
STEPS = [
    {'template_id': 't1', 'skill_key': 'spreadsheet-fundamentals', 'sequence_no': 1},
    {'template_id': 't1', 'skill_key': 'sql', 'sequence_no': 2},
    {'template_id': 't2', 'skill_key': 'html-css', 'sequence_no': 1},
    {'template_id': 't2', 'skill_key': 'javascript', 'sequence_no': 2},
]


def make_select(profile_rows=None, pref_rows=None):
    async def select(table, *, params=None, single=False):
        if table == 'profiles':
            return [] if profile_rows is None else profile_rows
        if table == 'student_preferences':
            return [] if pref_rows is None else pref_rows
        if table == 'roadmap_templates':
            return TEMPLATES
        if table == 'roadmap_steps':
            return STEPS
        raise AssertionError(f'unexpected table {table}')
    return AsyncMock(side_effect=select)


class GetBearerTokenTest(unittest.TestCase):
    def test_parses_bearer_token(self) -> None:
        self.assertEqual(get_bearer_token('Bearer abc'), 'abc')

    def test_rejects_invalid_headers(self) -> None:
        for value in ('Basic abc', None):
            with self.assertRaises(HTTPException) as ctx:
                get_bearer_token(value)
            self.assertEqual(ctx.exception.status_code, 401)


class ProfileApiTest(unittest.TestCase):
    def setUp(self) -> None:
        self.client = TestClient(app)
        app.dependency_overrides[get_current_user] = lambda: USER
        app.dependency_overrides[get_bearer_token] = lambda: 'token-123'

    def tearDown(self) -> None:
        app.dependency_overrides.clear()

    def test_get_profile_requires_authentication(self) -> None:
        app.dependency_overrides.clear()
        response = self.client.get('/api/profile')
        self.assertEqual(response.status_code, 401)

    def test_get_profile_returns_empty_profile_and_options(self) -> None:
        mock_client = AsyncMock()
        mock_client.select = make_select(profile_rows=[], pref_rows=[])
        with patch('app.api.routes.profile.SupabaseDataClient', return_value=mock_client):
            response = self.client.get('/api/profile', headers={'Authorization': 'Bearer token-123'})

        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertIsNone(body['profile'])
        self.assertIsNone(body['preferences'])
        skills = body['options']['skills_by_goal']
        self.assertIn('data_analyst', skills)
        self.assertIn('web_developer', skills)
        self.assertTrue(skills['data_analyst'])

    def test_first_profile_save_inserts_profile_and_preferences(self) -> None:
        mock_client = AsyncMock()
        mock_client.select = make_select(profile_rows=[], pref_rows=[])
        mock_client.insert = AsyncMock(side_effect=[[PROFILE_ROW], [PREF_ROW]])
        payload = {
            'goal': 'data_analyst',
            'current_level': 'beginner',
            'known_skills': ['sql'],
            'weekly_hours': 5,
            'format': 'video',
            'language': 'en',
            'budget': 'free_only',
        }
        with patch('app.api.routes.profile.SupabaseDataClient', return_value=mock_client):
            response = self.client.put('/api/profile', json=payload, headers={'Authorization': 'Bearer token-123'})

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['preferences']['goal'], 'data_analyst')
        self.assertEqual(mock_client.insert.await_count, 2)
        self.assertEqual(mock_client.insert.await_args_list[0].args, ('profiles', [{'auth_user_id': str(USER.id)}]))
        self.assertEqual(mock_client.insert.await_args_list[1].args, ('student_preferences', [{
            'profile_id': PROFILE_ROW['id'],
            **payload,
        }]))
        mock_client.update.assert_not_awaited()

    def test_existing_profile_and_preferences_use_mutable_patch_fields_only(self) -> None:
        existing_profile = {
            **PROFILE_ROW,
            'display_name': 'Ada Lovelace',
            'course': 'Applied Mathematics',
        }
        mock_client = AsyncMock()
        mock_client.select = make_select(profile_rows=[existing_profile], pref_rows=[PREF_ROW])
        mock_client.update = AsyncMock(side_effect=[[existing_profile], [PREF_ROW]])
        payload = {
            'goal': 'data_analyst',
            'current_level': 'beginner',
            'known_skills': ['sql'],
            'weekly_hours': 5,
            'format': 'video',
            'language': 'en',
            'budget': 'free_only',
        }
        with patch('app.api.routes.profile.SupabaseDataClient', return_value=mock_client):
            response = self.client.put('/api/profile', json=payload, headers={'Authorization': 'Bearer token-123'})

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['profile']['display_name'], 'Ada Lovelace')
        self.assertEqual(response.json()['profile']['course'], 'Applied Mathematics')
        self.assertEqual(mock_client.update.await_count, 2)
        profile_patch, pref_patch = mock_client.update.await_args_list
        self.assertEqual(profile_patch.args, ('profiles', {'display_name': 'Ada Lovelace', 'course': 'Applied Mathematics'}))
        self.assertEqual(profile_patch.kwargs['params'], {'auth_user_id': f'eq.{USER.id}'})
        self.assertNotIn('auth_user_id', profile_patch.args[1])
        self.assertEqual(pref_patch.args, ('student_preferences', payload))
        self.assertEqual(pref_patch.kwargs['params'], {'profile_id': f"eq.{PROFILE_ROW['id']}"})
        self.assertNotIn('profile_id', pref_patch.args[1])
        mock_client.insert.assert_not_awaited()

    def test_put_profile_preserves_existing_profile_fields(self) -> None:
        existing_profile = {
            **PROFILE_ROW,
            'display_name': 'Ada Lovelace',
            'course': 'Applied Mathematics',
        }
        mock_client = AsyncMock()
        mock_client.select = make_select(profile_rows=[existing_profile], pref_rows=[])
        mock_client.update = AsyncMock(return_value=[existing_profile])
        mock_client.insert = AsyncMock(return_value=[PREF_ROW])
        payload = {
            'goal': 'data_analyst',
            'current_level': 'beginner',
            'known_skills': ['sql'],
            'weekly_hours': 5,
            'format': 'video',
            'language': 'en',
            'budget': 'free_only',
        }
        with patch('app.api.routes.profile.SupabaseDataClient', return_value=mock_client):
            response = self.client.put('/api/profile', json=payload, headers={'Authorization': 'Bearer token-123'})

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['profile']['display_name'], 'Ada Lovelace')
        self.assertEqual(response.json()['profile']['course'], 'Applied Mathematics')
        profile_patch = mock_client.update.await_args
        self.assertEqual(profile_patch.args[1], {'display_name': 'Ada Lovelace', 'course': 'Applied Mathematics'})
        mock_client.insert.assert_awaited_once_with('student_preferences', [{
            'profile_id': PROFILE_ROW['id'],
            **payload,
        }])

    def test_get_profile_maps_malformed_profile_row_to_bad_gateway(self) -> None:
        mock_client = AsyncMock()
        mock_client.select = make_select(profile_rows=[{'id': 'not-a-uuid'}])
        with patch('app.api.routes.profile.SupabaseDataClient', return_value=mock_client):
            response = self.client.get('/api/profile', headers={'Authorization': 'Bearer token-123'})

        self.assertEqual(response.status_code, 502)
        self.assertEqual(response.json()['detail'], 'Invalid profile response')

    def test_get_profile_maps_malformed_preference_row_to_bad_gateway(self) -> None:
        mock_client = AsyncMock()
        mock_client.select = make_select(profile_rows=[PROFILE_ROW], pref_rows=[{'id': 'not-a-uuid'}])
        with patch('app.api.routes.profile.SupabaseDataClient', return_value=mock_client):
            response = self.client.get('/api/profile', headers={'Authorization': 'Bearer token-123'})

        self.assertEqual(response.status_code, 502)
        self.assertEqual(response.json()['detail'], 'Invalid preference response')

    def test_put_profile_rejects_unknown_skill(self) -> None:
        mock_client = AsyncMock()
        mock_client.select = make_select(profile_rows=[PROFILE_ROW], pref_rows=[])
        mock_client.upsert = AsyncMock()
        payload = {
            'goal': 'data_analyst',
            'current_level': 'beginner',
            'known_skills': ['not-a-skill'],
            'weekly_hours': 5,
            'format': 'video',
            'language': 'en',
            'budget': 'free_only',
        }
        with patch('app.api.routes.profile.SupabaseDataClient', return_value=mock_client):
            response = self.client.put('/api/profile', json=payload, headers={'Authorization': 'Bearer token-123'})

        self.assertEqual(response.status_code, 422)
        mock_client.upsert.assert_not_awaited()

    def test_put_profile_rejects_invalid_weekly_hours(self) -> None:
        mock_client = AsyncMock()
        mock_client.select = make_select(profile_rows=[PROFILE_ROW], pref_rows=[])
        mock_client.upsert = AsyncMock()
        payload = {
            'goal': 'data_analyst',
            'current_level': 'beginner',
            'known_skills': [],
            'weekly_hours': 41,
            'format': 'video',
            'language': 'en',
            'budget': 'free_only',
        }
        with patch('app.api.routes.profile.SupabaseDataClient', return_value=mock_client):
            response = self.client.put('/api/profile', json=payload, headers={'Authorization': 'Bearer token-123'})

        self.assertEqual(response.status_code, 422)


if __name__ == '__main__':
    unittest.main()
