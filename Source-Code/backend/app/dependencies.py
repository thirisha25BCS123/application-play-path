from typing import Optional
import httpx
from fastapi import Header
from .config import settings
from .errors import UnauthorizedError
from .schemas import AuthUserResponse


async def verify_supabase_token(access_token: str) -> AuthUserResponse:
    if not settings.supabase_configured:
        if settings.allow_dev_guest_auth:
            return AuthUserResponse(
                user_id="dev-guest-user",
                email="guest@playpath.local",
                role="parent",
                auth_mode="dev_guest",
            )
        raise UnauthorizedError("Supabase Auth is not configured on the server.")

    async with httpx.AsyncClient(timeout=8.0) as client:
        response = await client.get(
            f"{settings.supabase_url}/auth/v1/user",
            headers={
                "Authorization": f"Bearer {access_token}",
                "apikey": settings.supabase_anon_key,
            },
        )

    if response.status_code != 200:
        raise UnauthorizedError("Invalid or expired authentication token.")

    data = response.json()
    return AuthUserResponse(
        user_id=data["id"],
        email=data.get("email"),
        role=data.get("role", "parent"),
        auth_mode="supabase",
    )


async def get_current_user(
    authorization: Optional[str] = Header(default=None),
) -> AuthUserResponse:
    if not authorization:
        if settings.allow_dev_guest_auth:
            return AuthUserResponse(
                user_id="dev-guest-user",
                email="guest@playpath.local",
                role="parent",
                auth_mode="dev_guest",
            )
        raise UnauthorizedError("Missing Authorization header.")

    parts = authorization.split(" ", 1)
    if len(parts) != 2 or parts[0].lower() != "bearer":
        raise UnauthorizedError("Authorization header must use Bearer scheme.")

    return await verify_supabase_token(parts[1].strip())
