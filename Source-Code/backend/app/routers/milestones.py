from fastapi import APIRouter, Depends
from ..dependencies import get_current_user
from ..schemas import (
    AuthUserResponse,
    MilestoneRecordResponse,
    MilestoneUpdateRequest,
)
from ..store import store

router = APIRouter(
    prefix="/api/v1/children/{child_id}/milestones",
    tags=["Milestones"],
)


@router.get("", response_model=list[MilestoneRecordResponse])
async def list_milestones(
    child_id: str,
    user: AuthUserResponse = Depends(get_current_user),
) -> list[MilestoneRecordResponse]:
    return store.list_milestones(user.user_id, child_id)


@router.put("/{milestone_id}", response_model=MilestoneRecordResponse)
async def upsert_milestone(
    child_id: str,
    milestone_id: str,
    payload: MilestoneUpdateRequest,
    user: AuthUserResponse = Depends(get_current_user),
) -> MilestoneRecordResponse:
    return store.upsert_milestone(user.user_id, child_id, milestone_id, payload)
