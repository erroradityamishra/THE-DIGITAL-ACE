import unittest
from unittest.mock import AsyncMock

from fastapi import HTTPException

from app.services.supabase_data import SupabaseDataClient


class SupabaseDataClientTest(unittest.IsolatedAsyncioTestCase):
    async def test_select_rejects_non_dict_rows(self) -> None:
        client = SupabaseDataClient('https://example.supabase.co', 'anon-key', 'token')
        client._request = AsyncMock(return_value=[{'id': '1'}, 'not a row'])

        with self.assertRaises(HTTPException) as ctx:
            await client.select('profiles')

        self.assertEqual(ctx.exception.status_code, 502)

    async def test_insert_posts_rows_and_requests_representation(self) -> None:
        client = SupabaseDataClient('https://example.supabase.co', 'anon-key', 'token')
        client._request = AsyncMock(return_value=[{'id': '1'}])

        rows = [{'auth_user_id': 'user-id'}]
        result = await client.insert('profiles', rows)

        self.assertEqual(result, [{'id': '1'}])
        client._request.assert_awaited_once_with(
            'POST', 'profiles', json=rows, prefer='return=representation',
        )

    async def test_update_patches_filtered_rows_and_requests_representation(self) -> None:
        client = SupabaseDataClient('https://example.supabase.co', 'anon-key', 'token')
        client._request = AsyncMock(return_value=[{'id': '1'}])

        values = {'display_name': 'Ada', 'course': 'Math'}
        params = {'auth_user_id': 'eq.user-id'}
        result = await client.update('profiles', values, params=params)

        self.assertEqual(result, [{'id': '1'}])
        client._request.assert_awaited_once_with(
            'PATCH', 'profiles', params=params, json=values, prefer='return=representation',
        )

    async def test_update_rejects_non_row_payload(self) -> None:
        client = SupabaseDataClient('https://example.supabase.co', 'anon-key', 'token')
        client._request = AsyncMock(return_value='not a row')

        with self.assertRaises(HTTPException) as ctx:
            await client.update('student_preferences', {'goal': 'data_analyst'}, params={'profile_id': 'eq.profile-id'})

        self.assertEqual(ctx.exception.status_code, 502)


if __name__ == '__main__':
    unittest.main()
