from fastapi import APIRouter, Depends, status
from ..dependencies import get_current_user
from ..schemas import (
    AuthUserResponse,
    ObservationCreate,
    ObservationResponse,
    ObservationUpdate,
)
from ..store import store

router = APIRouter(
    prefix="/api/v1/children/{child_id}/observations",
    tags=["Observations"],
)


@router.get("", response_model=list[ObservationResponse])
async def list_observations(
    child_id: str,
    user: AuthUserResponse = Depends(get_current_user),
) -> list[ObservationResponse]:
    return store.list_observations(user.user_id, child_id)


@router.post("", response_model=ObservationResponse, status_code=status.HTTP_201_CREATED)
async def create_observation(
    child_id: str,
    payload: ObservationCreate,
    user: AuthUserResponse = Depends(get_current_user),
) -> ObservationResponse:
    return store.create_observation(user.user_id, child_id, payload)


@router.put("/{observation_id}", response_model=ObservationResponse)
async def update_observation(
    child_id: str,
    observation_id: str,
    payload: ObservationUpdate,
    user: AuthUserResponse = Depends(get_current_user),
) -> ObservationResponse:
    return store.update_observation(user.user_id, child_id, observation_id, payload)


@router.delete("/{observation_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_observation(
    child_id: str,
    observation_id: str,
    user: AuthUserResponse = Depends(get_current_user),
) -> None:
    store.delete_observation(user.user_id, child_id, observation_id)
