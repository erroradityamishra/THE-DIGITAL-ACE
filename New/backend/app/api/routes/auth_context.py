import httpx
from fastapi import Header, HTTPException
from pydantic import ValidationError

from app.core.config import settings
from app.models.user import AuthenticatedUser


def get_bearer_token(authorization: str | None = Header(default=None)) -> str:
    if not authorization:
        raise HTTPException(status_code=401, detail='Authentication required')

    scheme, separator, token = authorization.partition(' ')
    if not separator or scheme.lower() != 'bearer' or not token.strip():
        raise HTTPException(status_code=401, detail='Invalid authorization header')
    return token.strip()


async def get_current_user(authorization: str | None = Header(default=None)) -> AuthenticatedUser:
    token = get_bearer_token(authorization)

    url = f'{settings.supabase_url.rstrip("/")}/auth/v1/user' if settings.supabase_url else ''
    if not url.startswith(('https://', 'http://')):
        raise HTTPException(status_code=401, detail='Invalid authentication configuration')

    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            response = await client.get(
                url,
                headers={
                    'Authorization': f'Bearer {token}',
                    'apikey': settings.supabase_anon_key,
                },
            )
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=401, detail='Unable to verify authentication') from exc

    if response.status_code != 200:
        raise HTTPException(status_code=401, detail='Invalid authentication')

    try:
        return AuthenticatedUser.model_validate(response.json())
    except (ValidationError, ValueError, TypeError) as exc:
        raise HTTPException(status_code=401, detail='Invalid authentication payload') from exc
