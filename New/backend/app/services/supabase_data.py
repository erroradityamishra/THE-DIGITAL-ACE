from __future__ import annotations

from typing import Any

import httpx
from fastapi import HTTPException


class SupabaseDataClient:
    def __init__(self, base_url: str, anon_key: str, access_token: str) -> None:
        self.base_url = base_url.rstrip('/')
        self.anon_key = anon_key
        self.access_token = access_token

    def _headers(self, *, prefer: str | None = None) -> dict[str, str]:
        headers = {
            'Authorization': f'Bearer {self.access_token}',
            'apikey': self.anon_key,
            'Accept': 'application/json',
        }
        if prefer:
            headers['Prefer'] = prefer
        return headers

    def _url(self, table: str) -> str:
        if not self.base_url.startswith(('https://', 'http://')):
            raise HTTPException(status_code=502, detail='Invalid Supabase configuration')
        return f'{self.base_url}/rest/v1/{table}'

    async def _request(
        self,
        method: str,
        table: str,
        *,
        params: dict[str, str] | None = None,
        json: Any = None,
        prefer: str | None = None,
    ) -> Any:
        try:
            async with httpx.AsyncClient(timeout=5.0) as client:
                response = await client.request(
                    method,
                    self._url(table),
                    params=params,
                    json=json,
                    headers=self._headers(prefer=prefer),
                )
        except httpx.TimeoutException as exc:
            raise HTTPException(status_code=504, detail='Supabase request timed out') from exc
        except httpx.HTTPError as exc:
            raise HTTPException(status_code=502, detail='Supabase request failed') from exc

        if response.status_code >= 400:
            raise HTTPException(status_code=502, detail='Supabase request failed')

        if not response.content:
            return []
        try:
            return response.json()
        except ValueError as exc:
            raise HTTPException(status_code=502, detail='Invalid Supabase response') from exc

    @staticmethod
    def _rows(payload: Any) -> list[dict[str, Any]]:
        if isinstance(payload, dict):
            return [payload]
        if isinstance(payload, list) and all(isinstance(row, dict) for row in payload):
            return payload
        raise HTTPException(status_code=502, detail='Invalid Supabase response')

    async def select(
        self,
        table: str,
        *,
        params: dict[str, str] | None = None,
        single: bool = False,
    ) -> list[dict[str, Any]] | dict[str, Any]:
        rows = self._rows(await self._request('GET', table, params=params))
        return (rows[0] if rows else {}) if single else rows

    async def insert(self, table: str, rows: list[dict[str, Any]]) -> list[dict[str, Any]]:
        payload = await self._request('POST', table, json=rows, prefer='return=representation')
        return self._rows(payload)

    async def update(
        self,
        table: str,
        values: dict[str, Any],
        *,
        params: dict[str, str],
    ) -> list[dict[str, Any]]:
        payload = await self._request(
            'PATCH', table, params=params, json=values, prefer='return=representation',
        )
        return self._rows(payload)
