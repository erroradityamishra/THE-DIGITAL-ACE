from fastapi import APIRouter, Depends

from app.api.routes.auth_context import get_current_user
from app.models.user import AuthenticatedUser

router = APIRouter(prefix='/api')


@router.get('/health')
def api_health() -> dict[str, str]:
    return {'status': 'ok', 'service': 'digital-ace-api'}


@router.get('/auth/me')
async def auth_me(user: AuthenticatedUser = Depends(get_current_user)) -> AuthenticatedUser:
    return user
