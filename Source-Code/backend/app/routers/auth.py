from fastapi import APIRouter, Depends
from ..dependencies import get_current_user, verify_supabase_token
from ..schemas import AuthUserResponse, AuthVerifyRequest

router = APIRouter(prefix="/api/v1/auth", tags=["Authentication"])


@router.get("/me", response_model=AuthUserResponse)
async def get_authenticated_user(
    user: AuthUserResponse = Depends(get_current_user),
) -> AuthUserResponse:
    return user


@router.post("/verify", response_model=AuthUserResponse)
async def verify_token(payload: AuthVerifyRequest) -> AuthUserResponse:
    return await verify_supabase_token(payload.access_token)
