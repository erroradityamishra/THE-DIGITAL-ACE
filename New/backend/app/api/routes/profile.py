from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException

from app.api.routes.auth_context import get_bearer_token, get_current_user
from app.core.config import settings
from app.models.profile import (
    PreferenceInput,
    PreferenceRecord,
    ProfileOptions,
    ProfileRecord,
    ProfileResponse,
)
from app.models.user import AuthenticatedUser
from app.services.supabase_data import SupabaseDataClient

router = APIRouter(prefix='/api')

GOALS: list[str] = ['data_analyst', 'web_developer']
LEVELS: list[str] = ['beginner', 'intermediate', 'advanced']
FORMATS: list[str] = ['video', 'article', 'course', 'interactive', 'any']
LANGUAGES: list[str] = ['en', 'hi']
BUDGETS: list[str] = ['free_only', 'free_or_paid']


def _client(access_token: str) -> SupabaseDataClient:
    return SupabaseDataClient(
        base_url=settings.supabase_url,
        anon_key=settings.supabase_anon_key,
        access_token=access_token,
    )


async def load_profile_options(client: SupabaseDataClient) -> ProfileOptions:
    templates = await client.select('roadmap_templates', params={'select': 'id,goal_key', 'active': 'eq.true'})
    template_rows = templates if isinstance(templates, list) else [templates]
    goal_by_template = {row['id']: row['goal_key'] for row in template_rows if 'id' in row and 'goal_key' in row}

    steps = await client.select(
        'roadmap_steps',
        params={'select': 'template_id,skill_key,sequence_no', 'order': 'sequence_no.asc'},
    )
    step_rows = steps if isinstance(steps, list) else [steps]

    skills_by_goal: dict[str, list[str]] = {goal: [] for goal in GOALS}
    for row in sorted(step_rows, key=lambda r: (str(r.get('template_id', '')), int(r.get('sequence_no', 0)))):
        goal = goal_by_template.get(row.get('template_id'))
        skill = row.get('skill_key')
        if goal in skills_by_goal and isinstance(skill, str) and skill not in skills_by_goal[goal]:
            skills_by_goal[goal].append(skill)

    return ProfileOptions(
        goals=GOALS,
        levels=LEVELS,
        formats=FORMATS,
        languages=LANGUAGES,
        budgets=BUDGETS,
        skills_by_goal=skills_by_goal,
    )


def _one(rows: list[dict] | dict) -> dict | None:
    if isinstance(rows, dict):
        return rows or None
    return rows[0] if rows else None


@router.get('/profile', response_model=ProfileResponse)
async def get_profile(
    user: AuthenticatedUser = Depends(get_current_user),
    access_token: str = Depends(get_bearer_token),
) -> ProfileResponse:
    client = _client(access_token)
    profile_rows = await client.select(
        'profiles',
        params={'select': '*', 'auth_user_id': f'eq.{user.id}', 'limit': '1'},
    )
    profile_row = _one(profile_rows)
    profile = ProfileRecord.model_validate(profile_row) if profile_row else None

    preferences = None
    if profile is not None:
        pref_rows = await client.select(
            'student_preferences',
            params={'select': '*', 'profile_id': f'eq.{profile.id}', 'limit': '1'},
        )
        pref_row = _one(pref_rows)
        preferences = PreferenceRecord.model_validate(pref_row) if pref_row else None

    options = await load_profile_options(client)
    return ProfileResponse(profile=profile, preferences=preferences, options=options)


@router.put('/profile', response_model=ProfileResponse)
async def put_profile(
    payload: PreferenceInput,
    user: AuthenticatedUser = Depends(get_current_user),
    access_token: str = Depends(get_bearer_token),
) -> ProfileResponse:
    client = _client(access_token)
    options = await load_profile_options(client)

    allowed = set(options.skills_by_goal.get(payload.goal, []))
    unknown = [skill for skill in payload.known_skills if skill not in allowed]
    if unknown:
        raise HTTPException(status_code=422, detail='Unknown known_skills for selected goal')

    profile_rows = await client.upsert(
        'profiles',
        [{'auth_user_id': str(user.id)}],
        on_conflict='auth_user_id',
    )
    profile_row = _one(profile_rows)
    if not profile_row:
        # fallback: re-select if upsert returned no representation
        selected = await client.select(
            'profiles',
            params={'select': '*', 'auth_user_id': f'eq.{user.id}', 'limit': '1'},
        )
        profile_row = _one(selected)
    if not profile_row:
        raise HTTPException(status_code=502, detail='Profile upsert failed')
    profile = ProfileRecord.model_validate(profile_row)

    pref_rows = await client.upsert(
        'student_preferences',
        [
            {
                'profile_id': str(profile.id),
                'goal': payload.goal,
                'current_level': payload.current_level,
                'known_skills': payload.known_skills,
                'weekly_hours': payload.weekly_hours,
                'format': payload.format,
                'language': payload.language,
                'budget': payload.budget,
            }
        ],
        on_conflict='profile_id',
    )
    pref_row = _one(pref_rows)
    if not pref_row:
        selected = await client.select(
            'student_preferences',
            params={'select': '*', 'profile_id': f'eq.{profile.id}', 'limit': '1'},
        )
        pref_row = _one(selected)
    if not pref_row:
        raise HTTPException(status_code=502, detail='Preference upsert failed')

    preferences = PreferenceRecord.model_validate(pref_row)
    return ProfileResponse(profile=profile, preferences=preferences, options=options)
