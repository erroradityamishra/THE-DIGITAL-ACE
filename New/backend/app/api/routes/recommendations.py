from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from pydantic import ValidationError

from app.api.routes.auth_context import get_bearer_token, get_current_user
from app.core.config import settings
from app.models.profile import PreferenceRecord
from app.models.user import AuthenticatedUser
from app.services.recommender import recommend
from app.services.supabase_data import SupabaseDataClient

router = APIRouter(prefix='/api')


def _client(access_token: str) -> SupabaseDataClient:
    return SupabaseDataClient(
        base_url=settings.supabase_url,
        anon_key=settings.supabase_anon_key,
        access_token=access_token,
    )


def _catalog_rows(payload: object, table: str) -> list[dict]:
    if isinstance(payload, dict):
        return [payload]
    if isinstance(payload, list) and all(isinstance(row, dict) for row in payload):
        return payload
    raise HTTPException(status_code=502, detail=f'Invalid {table} response')


def _required_text(row: dict, field: str, table: str) -> str:
    value = row.get(field)
    if not isinstance(value, str) or not value.strip():
        raise HTTPException(status_code=502, detail=f'Invalid {table} response')
    return value


def _sequence_number(row: dict) -> int:
    value = row.get('sequence_no')
    if isinstance(value, bool) or not isinstance(value, (int, str)):
        raise HTTPException(status_code=502, detail='Invalid roadmap_steps response')
    if isinstance(value, str):
        if not value.isdecimal():
            raise HTTPException(status_code=502, detail='Invalid roadmap_steps response')
        value = int(value)
    if value < 1:
        raise HTTPException(status_code=502, detail='Invalid roadmap_steps response')
    return value


@router.get('/recommendations')
async def get_recommendations(
    user: AuthenticatedUser = Depends(get_current_user),
    access_token: str = Depends(get_bearer_token),
) -> dict:
    client = _client(access_token)
    profile_row = await client.select(
        'profiles',
        params={'select': '*', 'auth_user_id': f'eq.{user.id}', 'limit': '1'},
        single=True,
    )
    if not profile_row:
        raise HTTPException(status_code=404, detail='Saved preferences not found')

    preference_row = await client.select(
        'student_preferences',
        params={'select': '*', 'profile_id': f"eq.{profile_row['id']}", 'limit': '1'},
        single=True,
    )
    if not preference_row:
        raise HTTPException(status_code=404, detail='Saved preferences not found')
    try:
        preferences = PreferenceRecord.model_validate(preference_row)
    except ValidationError as exc:
        raise HTTPException(status_code=502, detail='Invalid saved preferences response') from exc

    template_rows = _catalog_rows(
        await client.select(
            'roadmap_templates',
            params={'select': 'id,goal_key,title', 'active': 'eq.true'},
        ),
        'roadmap_templates',
    )
    for row in template_rows:
        for field in ('id', 'goal_key', 'title'):
            _required_text(row, field, 'roadmap_templates')
    template = next((row for row in template_rows if row['goal_key'] == preferences.goal), None)
    if template is None:
        raise HTTPException(status_code=404, detail='Roadmap template not found')

    step_rows = _catalog_rows(
        await client.select(
            'roadmap_steps',
            params={'select': '*', 'order': 'sequence_no.asc'},
        ),
        'roadmap_steps',
    )
    for row in step_rows:
        for field in ('template_id', 'skill_key', 'title'):
            _required_text(row, field, 'roadmap_steps')
        _sequence_number(row)
    steps = sorted(
        (row for row in step_rows if row['template_id'] == template['id']),
        key=_sequence_number,
    )
    resource_rows = _catalog_rows(
        await client.select('resources', params={'select': '*'}),
        'resources',
    )
    for row in resource_rows:
        for field in ('id', 'title', 'provider', 'canonical_url', 'level', 'format', 'status'):
            _required_text(row, field, 'resources')
        for field in ('skill_tags', 'goal_tags'):
            tags = row.get(field)
            if not isinstance(tags, list) or any(not isinstance(tag, str) for tag in tags):
                raise HTTPException(status_code=502, detail='Invalid resources response')
        if not isinstance(row.get('is_free'), bool):
            raise HTTPException(status_code=502, detail='Invalid resources response')
        hours = row.get('estimated_hours')
        if isinstance(hours, bool) or not isinstance(hours, int) or hours < 1:
            raise HTTPException(status_code=502, detail='Invalid resources response')
    resources = resource_rows

    generated_at = datetime.now(timezone.utc)
    items = recommend(
        preferences.model_dump(),
        steps,
        resources,
        now=generated_at,
    )
    return {
        'goal': preferences.goal,
        'template': {'id': template['id'], 'title': template['title'], 'steps': steps},
        'items': items,
        'generated_at': generated_at.isoformat(),
    }
