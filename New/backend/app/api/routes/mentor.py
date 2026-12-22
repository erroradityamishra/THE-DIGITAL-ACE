from __future__ import annotations

import re
import time
from collections import deque
from datetime import datetime, timedelta, timezone
from urllib.parse import urlsplit

from fastapi import APIRouter, Depends, HTTPException
from pydantic import ValidationError

from app.api.routes.auth_context import get_bearer_token, get_current_user
from app.core.config import settings
from app.models.mentor import MentorChatRequest, MentorChatResponse, MentorGeneration
from app.models.user import AuthenticatedUser
from app.services.mentor import (
    GeminiMentorProvider,
    ProviderError,
    ProviderTimeout,
    ProviderUnavailable,
)
from app.services.recommender import MAX_VERIFICATION_AGE_DAYS, _verified_at
from app.services.supabase_data import SupabaseDataClient


router = APIRouter(prefix='/api')
RATE_LIMIT = 5
RATE_WINDOW_SECONDS = 60
MAX_SOURCES = 5
# shortcut: process-local limit, use shared storage when the API runs across workers.
_requests_by_user: dict[str, deque[float]] = {}
_STOP_WORDS = {'a', 'an', 'and', 'are', 'do', 'for', 'how', 'i', 'in', 'is', 'it', 'learn', 'me', 'my', 'of', 'on', 'the', 'to', 'what', 'with'}
_URL_PATTERN = re.compile(r'(?:https?://|www\.)[^\s<>()]+', re.IGNORECASE)
_MARKDOWN_LINK_PATTERN = re.compile(r'\]\(([^)]+)\)')
_HTML_LINK_PATTERN = re.compile(r'<a\b[^>]*?\bhref\s*=\s*["\']([^"\']+)["\']', re.IGNORECASE)


def _client(access_token: str) -> SupabaseDataClient:
    return SupabaseDataClient(
        base_url=settings.supabase_url,
        anon_key=settings.supabase_anon_key,
        access_token=access_token,
    )


def _allow_request(user_id: str) -> bool:
    now = time.monotonic()
    timestamps = _requests_by_user.setdefault(user_id, deque())
    while timestamps and now - timestamps[0] >= RATE_WINDOW_SECONDS:
        timestamps.popleft()
    if len(timestamps) >= RATE_LIMIT:
        return False
    timestamps.append(now)
    return True


def _tokens(value: str) -> set[str]:
    return {token for token in re.findall(r'[a-z0-9]+', value.lower()) if token not in _STOP_WORDS}


def _approved_resources(rows: object) -> list[dict]:
    if isinstance(rows, dict):
        rows = [rows]
    if not isinstance(rows, list) or any(not isinstance(row, dict) for row in rows):
        raise HTTPException(status_code=502, detail='Invalid resources response')

    approved = []
    verification_cutoff = datetime.now(timezone.utc) - timedelta(days=MAX_VERIFICATION_AGE_DAYS)
    for row in rows:
        resource_id, title, provider, url = (row.get(field) for field in ('id', 'title', 'provider', 'canonical_url'))
        tags = row.get('skill_tags')
        goal_tags = row.get('goal_tags', [])
        snippet = row.get('content_snippet')
        verified_at = _verified_at(row.get('last_verified_at'))
        try:
            parsed_url = urlsplit(url) if isinstance(url, str) else None
        except ValueError:
            parsed_url = None
        if (
            row.get('status') != 'active'
            or any(not isinstance(value, str) or not value.strip() for value in (resource_id, title, provider, url))
            or not isinstance(snippet, str)
            or not snippet.strip()
            or len(snippet) > 1200
            or verified_at is None
            or verified_at < verification_cutoff
            or not isinstance(tags, list)
            or any(not isinstance(tag, str) for tag in tags)
            or not isinstance(goal_tags, list)
            or any(not isinstance(tag, str) for tag in goal_tags)
            or any(not isinstance(row.get(field), str) or not row[field].strip() for field in ('level', 'format'))
            or parsed_url is None
            or parsed_url.scheme != 'https'
            or not parsed_url.hostname
            or parsed_url.username is not None
            or parsed_url.password is not None
        ):
            continue
        approved.append(row)
    return approved


def _relevant_resources(message: str, context, resources: list[dict]) -> list[dict]:
    query = _tokens(message)
    if context:
        query |= _tokens(' '.join(filter(None, [context.goal, context.current_level, *context.known_skills])))

    ranked = []
    for resource in resources:
        terms = _tokens(' '.join([
            resource['title'], resource['provider'], resource['content_snippet'], *resource['skill_tags'],
            *[tag for tag in resource.get('goal_tags', []) if isinstance(tag, str)],
        ]))
        score = len(query & terms)
        if score:
            ranked.append((score, resource))
    ranked.sort(key=lambda item: (-item[0], item[1]['id']))
    return [resource for _, resource in ranked[:MAX_SOURCES]]


def _check_answer_links(answer: str, resources: list[dict]) -> None:
    allowed_urls = {resource['canonical_url'] for resource in resources}
    links = _URL_PATTERN.findall(answer)
    links.extend(_MARKDOWN_LINK_PATTERN.findall(answer))
    links.extend(_HTML_LINK_PATTERN.findall(answer))
    for url in links:
        if url.rstrip('.,!?;:]}') not in allowed_urls:
            raise HTTPException(status_code=502, detail='Mentor returned an invalid answer')


@router.post('/mentor/chat', response_model=MentorChatResponse)
async def chat_with_mentor(
    payload: MentorChatRequest,
    user: AuthenticatedUser = Depends(get_current_user),
    access_token: str = Depends(get_bearer_token),
) -> MentorChatResponse:
    if not _allow_request(str(user.id)):
        raise HTTPException(status_code=429, detail='Mentor rate limit exceeded')

    client = _client(access_token)
    rows = await client.select(
        'resources',
        params={
            'select': 'id,title,provider,canonical_url,skill_tags,goal_tags,level,format,status,last_verified_at,content_snippet',
            'status': 'eq.active',
            'limit': '100',
        },
    )
    relevant = _relevant_resources(payload.message, payload.context, _approved_resources(rows))
    if not relevant:
        raise HTTPException(status_code=503, detail='No approved resources available to answer this question')

    try:
        generated = await GeminiMentorProvider().generate(
            message=payload.message,
            context=payload.context,
            resources=relevant,
        )
        result = MentorGeneration.model_validate(generated)
    except ProviderUnavailable as exc:
        raise HTTPException(status_code=503, detail='Mentor is not configured') from exc
    except ProviderTimeout as exc:
        raise HTTPException(status_code=504, detail='Mentor provider timed out') from exc
    except ProviderError as exc:
        raise HTTPException(status_code=502, detail='Mentor provider unavailable') from exc
    except (ValidationError, TypeError, ValueError) as exc:
        raise HTTPException(status_code=502, detail='Mentor returned an invalid answer') from exc

    by_id = {resource['id']: resource for resource in relevant}
    if len(result.source_ids) != len(set(result.source_ids)) or any(source_id not in by_id for source_id in result.source_ids):
        raise HTTPException(status_code=502, detail='Mentor returned an invalid answer')
    _check_answer_links(result.answer, relevant)
    sources = [
        {
            'id': by_id[source_id]['id'],
            'title': by_id[source_id]['title'],
            'provider': by_id[source_id]['provider'],
            'url': by_id[source_id]['canonical_url'],
        }
        for source_id in result.source_ids
    ]
    return MentorChatResponse(answer=result.answer, sources=sources, confidence=result.confidence)
