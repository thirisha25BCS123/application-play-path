from datetime import date, datetime, timezone
from typing import Dict
from uuid import uuid4
from .errors import NotFoundError
from .schemas import (
    ActivityRecordResponse,
    ActivityRecordUpdate,
    ChildCreate,
    ChildResponse,
    ChildUpdate,
    MilestoneHistoryEntry,
    MilestoneRecordResponse,
    MilestoneStatus,
    MilestoneUpdateRequest,
    ObservationCreate,
    ObservationResponse,
    ObservationUpdate,
)


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class InMemoryPlayPathStore:
    """
    Lightweight per-user repository store ready to be swapped for
    Supabase PostgreSQL queries without changing router contracts.
    """

    def __init__(self) -> None:
        self.children: Dict[str, ChildResponse] = {}
        self.milestones: Dict[str, MilestoneRecordResponse] = {}
        self.observations: Dict[str, ObservationResponse] = {}
        self.activities: Dict[str, ActivityRecordResponse] = {}

    def _ms_key(self, child_id: str, milestone_id: str) -> str:
        return f"{child_id}:{milestone_id}"

    def _act_key(self, child_id: str, activity_id: str) -> str:
        return f"{child_id}:{activity_id}"

    # Children
    def list_children(self, user_id: str) -> list[ChildResponse]:
        return [c for c in self.children.values() if c.user_id == user_id]

    def get_child(self, user_id: str, child_id: str) -> ChildResponse:
        child = self.children.get(child_id)
        if not child or child.user_id != user_id:
            raise NotFoundError("Child", child_id)
        return child

    def create_child(self, user_id: str, payload: ChildCreate) -> ChildResponse:
        child_id = f"child-{uuid4().hex[:8]}"
        child = ChildResponse(
            id=child_id,
            user_id=user_id,
            created_at=utc_now(),
            **payload.model_dump(),
        )
        self.children[child_id] = child
        return child

    def update_child(
        self, user_id: str, child_id: str, payload: ChildUpdate
    ) -> ChildResponse:
        existing = self.get_child(user_id, child_id)
        updated = existing.model_copy(update=payload.model_dump(exclude_unset=True))
        self.children[child_id] = updated
        return updated

    def delete_child(self, user_id: str, child_id: str) -> None:
        self.get_child(user_id, child_id)
        self.children.pop(child_id, None)
        prefix = f"{child_id}:"
        self.milestones = {
            k: v for k, v in self.milestones.items() if not k.startswith(prefix)
        }
        self.activities = {
            k: v for k, v in self.activities.items() if not k.startswith(prefix)
        }
        self.observations = {
            k: v for k, v in self.observations.items() if v.child_id != child_id
        }

    # Milestones
    def list_milestones(
        self, user_id: str, child_id: str
    ) -> list[MilestoneRecordResponse]:
        self.get_child(user_id, child_id)
        prefix = f"{child_id}:"
        return [v for k, v in self.milestones.items() if k.startswith(prefix)]

    def upsert_milestone(
        self,
        user_id: str,
        child_id: str,
        milestone_id: str,
        payload: MilestoneUpdateRequest,
    ) -> MilestoneRecordResponse:
        self.get_child(user_id, child_id)
        key = self._ms_key(child_id, milestone_id)
        existing = self.milestones.get(key)
        now = utc_now()
        history = list(existing.history) if existing else []
        history.insert(
            0,
            MilestoneHistoryEntry(
                status=payload.status,
                timestamp=now,
                note=payload.note,
            ),
        )
        record = MilestoneRecordResponse(
            child_id=child_id,
            milestone_id=milestone_id,
            domain=payload.domain or (existing.domain if existing else None),
            title=payload.title or (existing.title if existing else None),
            status=payload.status,
            achieved_date=(
                date.today()
                if payload.status == MilestoneStatus.achieved
                else (existing.achieved_date if existing else None)
            ),
            note=payload.note if payload.note is not None else (existing.note if existing else None),
            updated_at=now,
            history=history[:25],
        )
        self.milestones[key] = record
        return record

    # Observations
    def list_observations(
        self, user_id: str, child_id: str
    ) -> list[ObservationResponse]:
        self.get_child(user_id, child_id)
        items = [o for o in self.observations.values() if o.child_id == child_id]
        return sorted(items, key=lambda o: o.observed_date, reverse=True)

    def create_observation(
        self, user_id: str, child_id: str, payload: ObservationCreate
    ) -> ObservationResponse:
        self.get_child(user_id, child_id)
        obs_id = f"obs-{uuid4().hex[:8]}"
        obs = ObservationResponse(
            id=obs_id,
            child_id=child_id,
            created_at=utc_now(),
            **payload.model_dump(),
        )
        self.observations[obs_id] = obs
        return obs

    def update_observation(
        self,
        user_id: str,
        child_id: str,
        observation_id: str,
        payload: ObservationUpdate,
    ) -> ObservationResponse:
        self.get_child(user_id, child_id)
        existing = self.observations.get(observation_id)
        if not existing or existing.child_id != child_id:
            raise NotFoundError("Observation", observation_id)
        updated = existing.model_copy(
            update={**payload.model_dump(exclude_unset=True), "updated_at": utc_now()}
        )
        self.observations[observation_id] = updated
        return updated

    def delete_observation(
        self, user_id: str, child_id: str, observation_id: str
    ) -> None:
        self.get_child(user_id, child_id)
        existing = self.observations.get(observation_id)
        if not existing or existing.child_id != child_id:
            raise NotFoundError("Observation", observation_id)
        self.observations.pop(observation_id, None)

    # Activities
    def list_activities(
        self, user_id: str, child_id: str
    ) -> list[ActivityRecordResponse]:
        self.get_child(user_id, child_id)
        prefix = f"{child_id}:"
        return [v for k, v in self.activities.items() if k.startswith(prefix)]

    def upsert_activity(
        self,
        user_id: str,
        child_id: str,
        activity_id: str,
        payload: ActivityRecordUpdate,
    ) -> ActivityRecordResponse:
        self.get_child(user_id, child_id)
        key = self._act_key(child_id, activity_id)
        existing = self.activities.get(key)
        is_tried = (
            payload.is_tried
            if payload.is_tried is not None
            else (existing.is_tried if existing else False)
        )
        is_favorite = (
            payload.is_favorite
            if payload.is_favorite is not None
            else (existing.is_favorite if existing else False)
        )
        record = ActivityRecordResponse(
            child_id=child_id,
            activity_id=activity_id,
            is_tried=is_tried,
            is_favorite=is_favorite,
            duration_minutes=(
                payload.duration_minutes
                if payload.duration_minutes is not None
                else (existing.duration_minutes if existing else 0)
            ),
            domain=payload.domain or (existing.domain if existing else None),
            title=payload.title or (existing.title if existing else None),
            last_tried_at=utc_now() if is_tried else None,
        )
        self.activities[key] = record
        return record


store = InMemoryPlayPathStore()
