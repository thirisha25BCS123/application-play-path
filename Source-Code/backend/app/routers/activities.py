from fastapi import APIRouter, Depends
from ..dependencies import get_current_user
from ..schemas import (
    ActivityRecordResponse,
    ActivityRecordUpdate,
    AuthUserResponse,
)
from ..store import store

router = APIRouter(
    prefix="/api/v1/children/{child_id}/activities",
    tags=["Activities"],
)


@router.get("", response_model=list[ActivityRecordResponse])
async def list_activities(
    child_id: str,
    user: AuthUserResponse = Depends(get_current_user),
) -> list[ActivityRecordResponse]:
    return store.list_activities(user.user_id, child_id)


@router.put("/{activity_id}", response_model=ActivityRecordResponse)
async def upsert_activity(
    child_id: str,
    activity_id: str,
    payload: ActivityRecordUpdate,
    user: AuthUserResponse = Depends(get_current_user),
) -> ActivityRecordResponse:
    return store.upsert_activity(user.user_id, child_id, activity_id, payload)
