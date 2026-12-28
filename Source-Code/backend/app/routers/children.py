from fastapi import APIRouter, Depends, status
from ..dependencies import get_current_user
from ..schemas import AuthUserResponse, ChildCreate, ChildResponse, ChildUpdate
from ..store import store

router = APIRouter(prefix="/api/v1/children", tags=["Child Profiles"])


@router.get("", response_model=list[ChildResponse])
async def list_children(
    user: AuthUserResponse = Depends(get_current_user),
) -> list[ChildResponse]:
    return store.list_children(user.user_id)


@router.post("", response_model=ChildResponse, status_code=status.HTTP_201_CREATED)
async def create_child(
    payload: ChildCreate,
    user: AuthUserResponse = Depends(get_current_user),
) -> ChildResponse:
    return store.create_child(user.user_id, payload)


@router.get("/{child_id}", response_model=ChildResponse)
async def get_child(
    child_id: str,
    user: AuthUserResponse = Depends(get_current_user),
) -> ChildResponse:
    return store.get_child(user.user_id, child_id)


@router.put("/{child_id}", response_model=ChildResponse)
async def update_child(
    child_id: str,
    payload: ChildUpdate,
    user: AuthUserResponse = Depends(get_current_user),
) -> ChildResponse:
    return store.update_child(user.user_id, child_id, payload)


@router.delete("/{child_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_child(
    child_id: str,
    user: AuthUserResponse = Depends(get_current_user),
) -> None:
    store.delete_child(user.user_id, child_id)
