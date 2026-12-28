from datetime import datetime, timedelta, timezone
from typing import Literal, Optional
from fastapi import APIRouter, Depends, Query
from ..dependencies import get_current_user
from ..schemas import (
    AuthUserResponse,
    DevelopmentDomain,
    DomainProgressResponse,
    MilestoneStatus,
    ProgressReportResponse,
    SyncPayload,
    SyncResponse,
)
from ..store import store, utc_now

router = APIRouter(prefix="/api/v1", tags=["Reports & Sync"])

DATE_WINDOW_DAYS = {"7d": 7, "30d": 30, "90d": 90}


def _in_date_window(ts: Optional[datetime], date_filter: str) -> bool:
    if date_filter == "all":
        return True
    if ts is None:
        return False
    days = DATE_WINDOW_DAYS[date_filter]
    cutoff = datetime.now(timezone.utc) - timedelta(days=days)
    aware = ts if ts.tzinfo is not None else ts.replace(tzinfo=timezone.utc)
    return aware >= cutoff


@router.get("/children/{child_id}/reports", response_model=ProgressReportResponse)
async def get_progress_report(
    child_id: str,
    date_filter: Literal["all", "7d", "30d", "90d"] = Query(default="all"),
    domain: Optional[DevelopmentDomain] = Query(default=None),
    user: AuthUserResponse = Depends(get_current_user),
) -> ProgressReportResponse:
    child = store.get_child(user.user_id, child_id)
    milestones = store.list_milestones(user.user_id, child_id)
    observations = store.list_observations(user.user_id, child_id)
    activities = store.list_activities(user.user_id, child_id)

    filtered_milestones = [
        m
        for m in milestones
        if (domain is None or m.domain == domain)
        and _in_date_window(m.updated_at, date_filter)
    ]
    completed = [m for m in filtered_milestones if m.status == MilestoneStatus.achieved]
    emerging = [m for m in filtered_milestones if m.status == MilestoneStatus.emerging]

    filtered_obs = [
        o
        for o in observations
        if (domain is None or o.domain == domain)
        and _in_date_window(
            datetime(o.observed_date.year, o.observed_date.month, o.observed_date.day, 12, tzinfo=timezone.utc),
            date_filter,
        )
    ]
    filtered_acts = [
        a
        for a in activities
        if a.is_tried
        and (domain is None or a.domain == domain)
        and _in_date_window(a.last_tried_at, date_filter)
    ]

    domain_breakdown: list[DomainProgressResponse] = []
    for dom in DevelopmentDomain:
        dom_items = [m for m in milestones if m.domain == dom]
        achieved_n = sum(1 for m in dom_items if m.status == MilestoneStatus.achieved)
        emerging_n = sum(1 for m in dom_items if m.status == MilestoneStatus.emerging)
        not_yet_n = sum(1 for m in dom_items if m.status == MilestoneStatus.not_yet)
        total_n = len(dom_items)
        pct = round(((achieved_n + emerging_n * 0.5) / total_n) * 100) if total_n else 0
        domain_breakdown.append(
            DomainProgressResponse(
                domain=dom,
                achieved=achieved_n,
                emerging=emerging_n,
                not_yet=not_yet_n,
                total=total_n,
                completion_percent=pct,
            )
        )

    total_all = len(milestones)
    achieved_all = sum(1 for m in milestones if m.status == MilestoneStatus.achieved)
    emerging_all = sum(1 for m in milestones if m.status == MilestoneStatus.emerging)
    overall_pct = (
        round(((achieved_all + emerging_all * 0.5) / total_all) * 100)
        if total_all
        else 0
    )

    return ProgressReportResponse(
        child=child,
        generated_at=utc_now(),
        date_filter=date_filter,
        domain_filter=domain.value if domain else "all",
        overall_completion_percent=overall_pct,
        completed_milestones=completed,
        emerging_milestones=emerging,
        observations=filtered_obs,
        activity_history=filtered_acts,
        domain_breakdown=domain_breakdown,
    )


@router.post("/sync", response_model=SyncResponse)
async def sync_snapshot(
    payload: SyncPayload,
    user: AuthUserResponse = Depends(get_current_user),
) -> SyncResponse:
    _ = user
    return SyncResponse(
        synced=True,
        received_children=len(payload.children),
        received_milestones=len(payload.milestoneRecords),
        received_activities=len(payload.activityRecords),
        received_observations=len(payload.observations),
        synced_at=utc_now(),
    )
