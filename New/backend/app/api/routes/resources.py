from datetime import date, datetime, timedelta, timezone
from typing import Literal
from urllib.parse import urlsplit

from fastapi import APIRouter, Depends, HTTPException, Query

from app.api.routes.auth_context import get_bearer_token, get_current_user
from app.core.config import settings
from app.models.user import AuthenticatedUser
from app.services.recommender import MAX_VERIFICATION_AGE_DAYS
from app.services.supabase_data import SupabaseDataClient

router = APIRouter(prefix='/api')

Topic = Literal['data_analyst', 'web_developer']
Level = Literal['beginner', 'intermediate', 'advanced']
Format = Literal['video', 'article', 'course', 'interactive', 'any']
Cost = Literal['free', 'paid']


def _client(access_token: str) -> SupabaseDataClient:
    return SupabaseDataClient(
        base_url=settings.supabase_url,
        anon_key=settings.supabase_anon_key,
        access_token=access_token,
    )


def _catalog_rows(payload: object) -> list[dict]:
    if isinstance(payload, dict):
        return [payload]
    if isinstance(payload, list) and all(isinstance(row, dict) for row in payload):
        return payload
    raise HTTPException(status_code=502, detail='Invalid resources response')


def _required_text(row: dict, field: str) -> str:
    value = row.get(field)
    if not isinstance(value, str) or not value.strip():
        raise HTTPException(status_code=502, detail='Invalid resources response')
    return value


def _resource(row: dict) -> dict | None:
    for field in ('id', 'title', 'provider', 'canonical_url', 'level', 'format', 'status'):
        _required_text(row, field)
    if row['level'] not in ('beginner', 'intermediate', 'advanced'):
        raise HTTPException(status_code=502, detail='Invalid resources response')
    if row['format'] not in ('video', 'article', 'course', 'interactive', 'any'):
        raise HTTPException(status_code=502, detail='Invalid resources response')

    try:
        parts = urlsplit(row['canonical_url'])
    except ValueError as exc:
        raise HTTPException(status_code=502, detail='Invalid resources response') from exc
    if parts.scheme != 'https' or not parts.hostname or parts.username or parts.password:
        raise HTTPException(status_code=502, detail='Invalid resources response')

    tags: dict[str, list[str]] = {}
    for field in ('skill_tags', 'goal_tags'):
        value = row.get(field)
        if not isinstance(value, list) or any(not isinstance(tag, str) or not tag for tag in value):
            raise HTTPException(status_code=502, detail='Invalid resources response')
        tags[field] = value

    is_free = row.get('is_free')
    hours = row.get('estimated_hours')
    if not isinstance(is_free, bool) or isinstance(hours, bool) or not isinstance(hours, int) or hours < 1:
        raise HTTPException(status_code=502, detail='Invalid resources response')

    verified_value = row.get('last_verified_at')
    if verified_value is None:
        return None
    if not isinstance(verified_value, str):
        raise HTTPException(status_code=502, detail='Invalid resources response')
    try:
        verified_date = date.fromisoformat(verified_value)
    except ValueError as exc:
        raise HTTPException(status_code=502, detail='Invalid resources response') from exc

    cutoff = datetime.now(timezone.utc).date() - timedelta(days=MAX_VERIFICATION_AGE_DAYS)
    if row['status'] != 'active' or verified_date < cutoff:
        return None

    return {
        'id': row['id'],
        'title': row['title'],
        'provider': row['provider'],
        'canonical_url': row['canonical_url'],
        'skill_tags': tags['skill_tags'],
        'goal_tags': tags['goal_tags'],
        'level': row['level'],
        'format': row['format'],
        'cost': 'free' if is_free else 'paid',
        'estimated_hours': hours,
        'last_verified_at': verified_date.isoformat(),
    }


@router.get('/resources')
async def get_resources(
    topic: Topic | None = None,
    skill: str | None = Query(default=None, min_length=1, max_length=80, pattern=r'^[a-z0-9]+(?:-[a-z0-9]+)*$'),
    level: Level | None = None,
    format: Format | None = None,
    cost: Cost | None = None,
    _user: AuthenticatedUser = Depends(get_current_user),
    access_token: str = Depends(get_bearer_token),
) -> list[dict]:
    client = _client(access_token)
    try:
        rows = await client.select(
            'resources',
            params={'select': '*', 'status': 'eq.active', 'order': 'title.asc'},
        )
    except HTTPException as exc:
        if exc.status_code == 504:
            raise HTTPException(status_code=504, detail='Supabase request timed out') from exc
        raise HTTPException(status_code=502, detail='Supabase request failed') from exc

    resources = []
    for row in _catalog_rows(rows):
        resource = _resource(row)
        if resource is None:
            continue
        if topic is not None and topic not in resource['goal_tags']:
            continue
        if skill is not None and skill not in resource['skill_tags']:
            continue
        if level is not None and level != resource['level']:
            continue
        if format is not None and format != resource['format']:
            continue
        if cost is not None and cost != resource['cost']:
            continue
        resources.append(resource)
    return resources
