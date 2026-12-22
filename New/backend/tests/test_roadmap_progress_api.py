import unittest
from pathlib import Path
from unittest.mock import AsyncMock, patch
from uuid import UUID

from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.api.routes.auth_context import get_bearer_token, get_current_user
from app.api.routes import roadmap_progress as roadmap_progress_route
from app.models.user import AuthenticatedUser

progress_test_app = FastAPI()
progress_test_app.include_router(roadmap_progress_route.router)


USER = AuthenticatedUser(id=UUID('11111111-1111-4111-8111-111111111111'), email='student@example.com')
PROFILE = {'id': '22222222-2222-4222-8222-222222222222', 'auth_user_id': str(USER.id)}
PREFERENCES = {'profile_id': PROFILE['id'], 'goal': 'data_analyst'}
TEMPLATE = {'id': '33333333-3333-4333-8333-333333333333', 'goal_key': 'data_analyst', 'title': 'Data Analyst'}
OTHER_TEMPLATE = {'id': '44444444-4444-4444-8444-444444444444', 'goal_key': 'web_developer', 'title': 'Web Developer'}
STEPS = [
    {
        'id': '55555555-5555-4555-8555-555555555555',
        'template_id': TEMPLATE['id'],
        'skill_key': 'spreadsheet-fundamentals',
        'title': 'Spreadsheet Fundamentals',
        'sequence_no': 1,
        'estimated_hours': 6,
        'prerequisite_keys': [],
    },
    {
        'id': '66666666-6666-4666-8666-666666666666',
        'template_id': TEMPLATE['id'],
        'skill_key': 'sql',
        'title': 'SQL',
        'sequence_no': 2,
        'estimated_hours': 10,
        'prerequisite_keys': ['spreadsheet-fundamentals'],
    },
    {
        'id': '77777777-7777-4777-8777-777777777777',
        'template_id': OTHER_TEMPLATE['id'],
        'skill_key': 'html-css',
        'title': 'HTML and CSS',
        'sequence_no': 1,
        'estimated_hours': 8,
        'prerequisite_keys': [],
    },
]


class RoadmapProgressApiTest(unittest.TestCase):
    def setUp(self) -> None:
        self.client = TestClient(progress_test_app)
        progress_test_app.dependency_overrides[get_current_user] = lambda: USER
        progress_test_app.dependency_overrides[get_bearer_token] = lambda: 'token-123'

    def tearDown(self) -> None:
        progress_test_app.dependency_overrides.clear()

    def make_client(self, *, profile_rows=None, preference_rows=None, progress_rows=None):
        state = {'progress': list(progress_rows or [])}
        calls = []

        async def select(table, *, params=None, single=False):
            calls.append((table, params or {}))
            if table == 'profiles':
                rows = list(profile_rows if profile_rows is not None else [PROFILE])
                rows = [row for row in rows if row.get('auth_user_id') == (params or {}).get('auth_user_id', '').removeprefix('eq.')]
            elif table == 'student_preferences':
                rows = list(preference_rows if preference_rows is not None else [PREFERENCES])
                rows = [row for row in rows if row.get('profile_id') == (params or {}).get('profile_id', '').removeprefix('eq.')]
            elif table == 'roadmap_templates':
                rows = [TEMPLATE] if (params or {}).get('goal_key') == f"eq.{PREFERENCES['goal']}" else []
            elif table == 'roadmap_steps':
                rows = [row for row in STEPS if row['template_id'] == (params or {}).get('template_id', '').removeprefix('eq.')]
            elif table == 'student_progress':
                rows = [row for row in state['progress'] if row.get('profile_id') == (params or {}).get('profile_id', '').removeprefix('eq.')]
                if 'roadmap_step_id' in (params or {}):
                    step_id = params['roadmap_step_id'].removeprefix('eq.')
                    rows = [row for row in rows if row.get('roadmap_step_id') == step_id]
            else:
                raise AssertionError(f'unexpected table {table}')
            return (rows[0] if rows else {}) if single else rows

        async def insert(table, rows):
            self.assertEqual(table, 'student_progress')
            saved = []
            for row in rows:
                saved_row = {'id': '88888888-8888-4888-8888-888888888888', **row}
                state['progress'].append(saved_row)
                saved.append(saved_row.copy())
            return saved

        async def update(table, values, *, params):
            self.assertEqual(table, 'student_progress')
            saved = []
            for row in state['progress']:
                if all(row.get(key) == value.removeprefix('eq.') for key, value in params.items()):
                    row.update(values)
                    saved.append(row.copy())
            return saved

        client = AsyncMock()
        client.select = AsyncMock(side_effect=select)
        client.insert = AsyncMock(side_effect=insert)
        client.update = AsyncMock(side_effect=update)
        return client, state, calls

    def test_roadmap_requires_authentication(self) -> None:
        progress_test_app.dependency_overrides.clear()
        response = self.client.get('/api/roadmap')
        self.assertEqual(response.status_code, 401)

    def test_get_roadmap_returns_empty_state_without_saved_profile(self) -> None:
        mock_client, _, _ = self.make_client(profile_rows=[])
        with patch('app.api.routes.roadmap_progress.SupabaseDataClient', return_value=mock_client):
            response = self.client.get('/api/roadmap', headers={'Authorization': 'Bearer token-123'})

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {
            'goal': None,
            'template': None,
            'steps': [],
            'completion_percentage': 0,
            'next_action': None,
        })

    def test_get_roadmap_returns_empty_state_without_saved_preferences(self) -> None:
        mock_client, _, _ = self.make_client(preference_rows=[])
        with patch('app.api.routes.roadmap_progress.SupabaseDataClient', return_value=mock_client):
            response = self.client.get('/api/roadmap', headers={'Authorization': 'Bearer token-123'})

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['steps'], [])
        self.assertEqual(response.json()['completion_percentage'], 0)
        self.assertIsNone(response.json()['next_action'])

    def test_completion_update_is_visible_after_reload_and_scoped_to_owner(self) -> None:
        mock_client, _, calls = self.make_client()
        with patch('app.api.routes.roadmap_progress.SupabaseDataClient', return_value=mock_client):
            before = self.client.get('/api/roadmap', headers={'Authorization': 'Bearer token-123'})
            updated = self.client.post(
                '/api/progress',
                json={'step_id': STEPS[0]['id'], 'status': 'completed'},
                headers={'Authorization': 'Bearer token-123'},
            )
            after = self.client.get('/api/roadmap', headers={'Authorization': 'Bearer token-123'})

        self.assertEqual(before.status_code, 200)
        self.assertEqual(before.json()['completion_percentage'], 0)
        self.assertEqual(updated.status_code, 200)
        self.assertEqual(after.status_code, 200)
        body = after.json()
        self.assertEqual([step['sequence_no'] for step in body['steps']], [1, 2])
        self.assertEqual(body['steps'][0]['status'], 'completed')
        self.assertEqual(body['completion_percentage'], 50)
        self.assertEqual(body['next_action']['id'], STEPS[1]['id'])
        mock_client.insert.assert_awaited_once_with('student_progress', [{
            'profile_id': PROFILE['id'],
            'roadmap_step_id': STEPS[0]['id'],
            'status': 'completed',
        }])
        mock_client.update.assert_not_awaited()
        profile_queries = [params for table, params in calls if table == 'profiles']
        self.assertTrue(profile_queries)
        self.assertTrue(all(query.get('auth_user_id') == f"eq.{USER.id}" for query in profile_queries))
        progress_queries = [params for table, params in calls if table == 'student_progress']
        self.assertTrue(progress_queries)
        self.assertTrue(all(query.get('profile_id') == f"eq.{PROFILE['id']}" for query in progress_queries))

    def test_existing_progress_updates_status_without_resending_conflict_keys(self) -> None:
        existing = {
            'id': '88888888-8888-4888-8888-888888888888',
            'profile_id': PROFILE['id'],
            'roadmap_step_id': STEPS[0]['id'],
            'status': 'completed',
            'completed_at': '2026-12-21T00:00:00+00:00',
        }
        mock_client, _, _ = self.make_client(progress_rows=[existing])
        with patch('app.api.routes.roadmap_progress.SupabaseDataClient', return_value=mock_client):
            response = self.client.post(
                '/api/progress',
                json={'step_id': STEPS[0]['id'], 'status': 'not_started'},
                headers={'Authorization': 'Bearer token-123'},
            )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['steps'][0]['status'], 'not_started')
        self.assertEqual(response.json()['completion_percentage'], 0)
        mock_client.insert.assert_not_awaited()
        mock_client.update.assert_awaited_once_with(
            'student_progress',
            {'status': 'not_started'},
            params={
                'profile_id': f"eq.{PROFILE['id']}",
                'roadmap_step_id': f"eq.{STEPS[0]['id']}",
            },
        )

    def test_progress_requires_authentication(self) -> None:
        progress_test_app.dependency_overrides.clear()
        response = self.client.post('/api/progress', json={
            'step_id': STEPS[0]['id'],
            'status': 'completed',
        })
        self.assertEqual(response.status_code, 401)

    def test_rejects_step_outside_selected_roadmap(self) -> None:
        mock_client, _, _ = self.make_client()
        with patch('app.api.routes.roadmap_progress.SupabaseDataClient', return_value=mock_client):
            response = self.client.post(
                '/api/progress',
                json={'step_id': STEPS[2]['id'], 'status': 'completed'},
                headers={'Authorization': 'Bearer token-123'},
            )

        self.assertEqual(response.status_code, 422)
        mock_client.insert.assert_not_awaited()
        mock_client.update.assert_not_awaited()

    def test_rejects_invalid_status(self) -> None:
        mock_client, _, _ = self.make_client()
        with patch('app.api.routes.roadmap_progress.SupabaseDataClient', return_value=mock_client):
            response = self.client.post(
                '/api/progress',
                json={'step_id': STEPS[0]['id'], 'status': 'started'},
                headers={'Authorization': 'Bearer token-123'},
            )

        self.assertEqual(response.status_code, 422)
        mock_client.insert.assert_not_awaited()
        mock_client.update.assert_not_awaited()

    def test_rejects_unknown_step_id(self) -> None:
        mock_client, _, _ = self.make_client()
        with patch('app.api.routes.roadmap_progress.SupabaseDataClient', return_value=mock_client):
            response = self.client.post(
                '/api/progress',
                json={'step_id': '99999999-9999-4999-8999-999999999999', 'status': 'completed'},
                headers={'Authorization': 'Bearer token-123'},
            )

        self.assertEqual(response.status_code, 422)
        mock_client.insert.assert_not_awaited()
        mock_client.update.assert_not_awaited()

    def test_request_cannot_choose_another_users_profile(self) -> None:
        mock_client, _, _ = self.make_client()
        with patch('app.api.routes.roadmap_progress.SupabaseDataClient', return_value=mock_client):
            response = self.client.post(
                '/api/progress',
                json={
                    'step_id': STEPS[0]['id'],
                    'status': 'completed',
                    'profile_id': '99999999-9999-4999-8999-999999999999',
                    'user_id': '99999999-9999-4999-8999-999999999999',
                },
                headers={'Authorization': 'Bearer token-123'},
            )

        self.assertEqual(response.status_code, 422)
        mock_client.insert.assert_not_awaited()
        mock_client.update.assert_not_awaited()


class RoadmapProgressMigrationTest(unittest.TestCase):
    def test_progress_storage_is_owner_only_and_limits_client_writes(self) -> None:
        root = Path(__file__).resolve().parents[2]
        migration = (root / 'supabase' / 'migrations' / '0003_student_progress.sql').read_text(encoding='utf-8')

        self.assertIn('create table if not exists public.student_progress', migration)
        self.assertIn('alter table public.student_progress enable row level security', migration)
        self.assertIn('revoke all on public.student_progress from anon', migration)
        self.assertIn('revoke all on public.student_progress from authenticated', migration)
        self.assertIn('create policy "student_progress_select_own"', migration)
        self.assertIn('create policy "student_progress_insert_own"', migration)
        self.assertIn('create policy "student_progress_update_own"', migration)
        self.assertEqual(migration.count('auth.uid()'), 4)
        insert_check = migration.split('create policy "student_progress_insert_own"', 1)[1].split(';', 1)[0]
        update_check = migration.split('create policy "student_progress_update_own"', 1)[1].split(';', 1)[0]
        for policy in (insert_check, update_check):
            self.assertIn('exists (', policy.lower())
            self.assertIn('public.profiles', policy)
            self.assertIn('public.student_preferences', policy)
            self.assertIn('public.roadmap_steps', policy)
            self.assertIn('public.roadmap_templates', policy)
            self.assertIn('p.auth_user_id = auth.uid()', policy)
            self.assertIn('rt.goal_key = pref.goal', policy)
            self.assertIn('rs.id = student_progress.roadmap_step_id', policy)
        self.assertIn('grant insert (profile_id, roadmap_step_id, status) on public.student_progress to authenticated', migration)
        self.assertIn('grant update (status) on public.student_progress to authenticated', migration)
        self.assertNotIn('grant delete on public.student_progress to authenticated', migration)


if __name__ == '__main__':
    unittest.main()
