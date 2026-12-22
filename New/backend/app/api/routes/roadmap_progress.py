from __future__ import annotations

from typing import Literal
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field, ValidationError

from app.api.routes.auth_context import get_bearer_token, get_current_user
from app.core.config import settings
from app.models.user import AuthenticatedUser
from app.services.supabase_data import SupabaseDataClient

router = APIRouter(prefix='/api')
GOALS = {'data_analyst', 'web_developer'}
STATUSES = {'not_started', 'completed'}


class ProgressInput(BaseModel):
    model_config = ConfigDict(extra='forbid')

    step_id: UUID
    status: Literal['not_started', 'completed']


class RoadmapStep(BaseModel):
    id: UUID
    template_id: UUID
    skill_key: str
    title: str
    sequence_no: int = Field(ge=1)
    estimated_hours: int = Field(ge=1)
    prerequisite_keys: list[str]


def _client(access_token: str) -> SupabaseDataClient:
    return SupabaseDataClient(
        base_url=settings.supabase_url,
        anon_key=settings.supabase_anon_key,
        access_token=access_token,
    )


def _rows(payload: object, table: str) -> list[dict]:
    if isinstance(payload, dict):
        return [payload] if payload else []
    if isinstance(payload, list) and all(isinstance(row, dict) for row in payload):
        return payload
    raise HTTPException(status_code=502, detail=f'Invalid {table} response')


def _required_text(row: dict, field: str, table: str) -> str:
    value = row.get(field)
    if not isinstance(value, str) or not value.strip():
        raise HTTPException(status_code=502, detail=f'Invalid {table} response')
    return value


async def _saved_profile(client: SupabaseDataClient, user: AuthenticatedUser) -> tuple[str | None, str | None]:
    profile = await client.select(
        'profiles',
        params={'select': 'id,auth_user_id', 'auth_user_id': f'eq.{user.id}', 'limit': '1'},
        single=True,
    )
    if not profile:
        return None, None
    if not isinstance(profile, dict) or profile.get('auth_user_id') != str(user.id):
        raise HTTPException(status_code=502, detail='Invalid profile response')
    try:
        profile_id = str(UUID(profile['id']))
    except (KeyError, TypeError, ValueError) as exc:
        raise HTTPException(status_code=502, detail='Invalid profile response') from exc

    preferences = await client.select(
        'student_preferences',
        params={'select': 'profile_id,goal', 'profile_id': f'eq.{profile_id}', 'limit': '1'},
        single=True,
    )
    if not preferences:
        return profile_id, None
    if not isinstance(preferences, dict) or preferences.get('profile_id') != profile_id:
        raise HTTPException(status_code=502, detail='Invalid preference response')
    goal = preferences.get('goal')
    if not isinstance(goal, str) or goal not in GOALS:
        raise HTTPException(status_code=502, detail='Invalid preference response')
    return profile_id, goal


async def _roadmap(client: SupabaseDataClient, user: AuthenticatedUser) -> tuple[dict, str | None]:
    profile_id, goal = await _saved_profile(client, user)
    if not profile_id or not goal:
        return ({
            'goal': None,
            'template': None,
            'steps': [],
            'completion_percentage': 0,
            'next_action': None,
        }, profile_id)

    template = await client.select(
        'roadmap_templates',
        params={
            'select': 'id,goal_key,title',
            'goal_key': f'eq.{goal}',
            'active': 'eq.true',
            'limit': '1',
        },
        single=True,
    )
    if not template:
        raise HTTPException(status_code=404, detail='Roadmap template not found')
    if not isinstance(template, dict) or template.get('goal_key') != goal:
        raise HTTPException(status_code=502, detail='Invalid roadmap_templates response')
    try:
        template_id = str(UUID(_required_text(template, 'id', 'roadmap_templates')))
    except ValueError as exc:
        raise HTTPException(status_code=502, detail='Invalid roadmap_templates response') from exc
    title = _required_text(template, 'title', 'roadmap_templates')

    step_rows = _rows(
        await client.select(
            'roadmap_steps',
            params={
                'select': 'id,template_id,skill_key,title,sequence_no,estimated_hours,prerequisite_keys',
                'template_id': f'eq.{template_id}',
                'order': 'sequence_no.asc',
            },
        ),
        'roadmap_steps',
    )
    try:
        steps = [RoadmapStep.model_validate(row) for row in step_rows]
    except ValidationError as exc:
        raise HTTPException(status_code=502, detail='Invalid roadmap_steps response') from exc
    if any(str(step.template_id) != template_id for step in steps):
        raise HTTPException(status_code=502, detail='Invalid roadmap_steps response')
    steps.sort(key=lambda step: step.sequence_no)

    progress_rows = _rows(
        await client.select(
            'student_progress',
            params={
                'select': 'profile_id,roadmap_step_id,status,completed_at',
                'profile_id': f'eq.{profile_id}',
            },
        ),
        'student_progress',
    ) if steps else []
    step_ids = {str(step.id) for step in steps}
    progress_by_step: dict[str, dict] = {}
    for row in progress_rows:
        step_id = row.get('roadmap_step_id')
        if row.get('profile_id') != profile_id or not isinstance(step_id, str) or step_id not in step_ids:
            continue
        status = row.get('status')
        if not isinstance(status, str) or status not in STATUSES:
            raise HTTPException(status_code=502, detail='Invalid student_progress response')
        if row.get('completed_at') is not None and not isinstance(row['completed_at'], str):
            raise HTTPException(status_code=502, detail='Invalid student_progress response')
        progress_by_step[step_id] = row

    result_steps = []
    for step in steps:
        progress = progress_by_step.get(str(step.id), {})
        result_steps.append({
            **step.model_dump(mode='json'),
            'status': progress.get('status', 'not_started'),
            'completed_at': progress.get('completed_at') if progress.get('status') == 'completed' else None,
        })
    completed = sum(step['status'] == 'completed' for step in result_steps)
    next_action = next((step for step in result_steps if step['status'] != 'completed'), None)
    return ({
        'goal': goal,
        'template': {'id': template_id, 'title': title},
        'steps': result_steps,
        'completion_percentage': round(completed * 100 / len(result_steps)) if result_steps else 0,
        'next_action': next_action,
    }, profile_id)


@router.get('/roadmap')
async def get_roadmap(
    user: AuthenticatedUser = Depends(get_current_user),
    access_token: str = Depends(get_bearer_token),
) -> dict:
    roadmap, _ = await _roadmap(_client(access_token), user)
    return roadmap


@router.post('/progress')
async def post_progress(
    payload: ProgressInput,
    user: AuthenticatedUser = Depends(get_current_user),
    access_token: str = Depends(get_bearer_token),
) -> dict:
    client = _client(access_token)
    current, profile_id = await _roadmap(client, user)
    if not profile_id or not current['goal']:
        raise HTTPException(status_code=404, detail='Saved preferences not found')
    step_ids = {step['id'] for step in current['steps']}
    if str(payload.step_id) not in step_ids:
        raise HTTPException(status_code=422, detail='Step is outside the selected roadmap')
    progress_filter = {
        'profile_id': f'eq.{profile_id}',
        'roadmap_step_id': f'eq.{payload.step_id}',
    }
    existing = await client.select(
        'student_progress',
        params={**progress_filter, 'limit': '1'},
        single=True,
    )
    if existing:
        await client.update('student_progress', {'status': payload.status}, params=progress_filter)
    else:
        await client.insert('student_progress', [{
            'profile_id': profile_id,
            'roadmap_step_id': str(payload.step_id),
            'status': payload.status,
        }])
    roadmap, _ = await _roadmap(client, user)
    return roadmap
