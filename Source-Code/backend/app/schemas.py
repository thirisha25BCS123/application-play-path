from datetime import date, datetime
from enum import Enum
from typing import Literal, Optional
from pydantic import BaseModel, ConfigDict, Field, field_validator


class DevelopmentDomain(str, Enum):
    physical = "physical"
    cognitive = "cognitive"
    language = "language"
    social = "social"
    emotional = "emotional"


class MilestoneStatus(str, Enum):
    not_yet = "not_yet"
    emerging = "emerging"
    achieved = "achieved"


class ObservationType(str, Enum):
    observation = "observation"
    development_update = "development_update"


# ---------- Auth ----------

class AuthVerifyRequest(BaseModel):
    access_token: str = Field(..., min_length=10, description="Supabase JWT access token")


class AuthUserResponse(BaseModel):
    user_id: str
    email: Optional[str] = None
    role: str = "parent"
    auth_mode: Literal["supabase", "dev_guest"]


# ---------- Children ----------

class ChildBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=80)
    date_of_birth: date
    avatar_color: str = Field(default="#6B57B8", pattern=r"^#[0-9A-Fa-f]{6}$")
    avatar_icon: Optional[str] = Field(default=None, max_length=40)

    @field_validator("name")
    @classmethod
    def strip_name(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Child name cannot be blank.")
        return cleaned

    @field_validator("date_of_birth")
    @classmethod
    def validate_dob(cls, v: date) -> date:
        if v > date.today():
            raise ValueError("Date of birth cannot be in the future.")
        return v


class ChildCreate(ChildBase):
    pass


class ChildUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=80)
    date_of_birth: Optional[date] = None
    avatar_color: Optional[str] = Field(default=None, pattern=r"^#[0-9A-Fa-f]{6}$")
    avatar_icon: Optional[str] = Field(default=None, max_length=40)

    @field_validator("date_of_birth")
    @classmethod
    def validate_dob(cls, v: Optional[date]) -> Optional[date]:
        if v is not None and v > date.today():
            raise ValueError("Date of birth cannot be in the future.")
        return v


class ChildResponse(ChildBase):
    model_config = ConfigDict(from_attributes=True)
    id: str
    user_id: str
    created_at: datetime


# ---------- Milestones ----------

class MilestoneHistoryEntry(BaseModel):
    status: MilestoneStatus
    timestamp: datetime
    note: Optional[str] = None


class MilestoneUpdateRequest(BaseModel):
    status: MilestoneStatus
    domain: Optional[DevelopmentDomain] = None
    title: Optional[str] = Field(default=None, max_length=140)
    note: Optional[str] = Field(default=None, max_length=600)


class MilestoneRecordResponse(BaseModel):
    child_id: str
    milestone_id: str
    domain: Optional[DevelopmentDomain] = None
    title: Optional[str] = None
    status: MilestoneStatus
    achieved_date: Optional[date] = None
    note: Optional[str] = None
    updated_at: datetime
    history: list[MilestoneHistoryEntry] = Field(default_factory=list)


# ---------- Observations ----------

class ObservationBase(BaseModel):
    type: ObservationType = ObservationType.observation
    title: str = Field(..., min_length=1, max_length=140)
    note: str = Field(default="", max_length=2000)
    observed_date: date = Field(default_factory=date.today)
    photo_uri: Optional[str] = Field(default=None, max_length=1000)
    domain: Optional[DevelopmentDomain] = None

    @field_validator("title")
    @classmethod
    def strip_title(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Observation title cannot be blank.")
        return cleaned


class ObservationCreate(ObservationBase):
    pass


class ObservationUpdate(BaseModel):
    type: Optional[ObservationType] = None
    title: Optional[str] = Field(default=None, min_length=1, max_length=140)
    note: Optional[str] = Field(default=None, max_length=2000)
    observed_date: Optional[date] = None
    photo_uri: Optional[str] = Field(default=None, max_length=1000)
    domain: Optional[DevelopmentDomain] = None


class ObservationResponse(ObservationBase):
    id: str
    child_id: str
    created_at: datetime
    updated_at: Optional[datetime] = None


# ---------- Activities ----------

class ActivityRecordUpdate(BaseModel):
    is_tried: Optional[bool] = None
    is_favorite: Optional[bool] = None
    duration_minutes: Optional[int] = Field(default=None, ge=1, le=240)
    domain: Optional[DevelopmentDomain] = None
    title: Optional[str] = Field(default=None, max_length=140)


class ActivityRecordResponse(BaseModel):
    child_id: str
    activity_id: str
    is_tried: bool = False
    is_favorite: bool = False
    duration_minutes: int = 0
    domain: Optional[DevelopmentDomain] = None
    title: Optional[str] = None
    last_tried_at: Optional[datetime] = None


# ---------- Reports & Sync ----------

class DomainProgressResponse(BaseModel):
    domain: DevelopmentDomain
    achieved: int
    emerging: int
    not_yet: int
    total: int
    completion_percent: int


class ProgressReportResponse(BaseModel):
    child: ChildResponse
    generated_at: datetime
    date_filter: Literal["all", "7d", "30d", "90d"]
    domain_filter: str
    overall_completion_percent: int
    completed_milestones: list[MilestoneRecordResponse]
    emerging_milestones: list[MilestoneRecordResponse]
    observations: list[ObservationResponse]
    activity_history: list[ActivityRecordResponse]
    domain_breakdown: list[DomainProgressResponse]


class SyncPayload(BaseModel):
    children: list[dict] = Field(default_factory=list)
    milestoneRecords: dict = Field(default_factory=dict)
    activityRecords: dict = Field(default_factory=dict)
    observations: list[dict] = Field(default_factory=list)


class SyncResponse(BaseModel):
    synced: bool
    received_children: int
    received_milestones: int
    received_activities: int
    received_observations: int
    synced_at: datetime
