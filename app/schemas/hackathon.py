from pydantic import BaseModel
from datetime import datetime
from typing import Optional
from models.hackathon import HackathonStatus
from schemas.user import UserResponse


class HackathonBase(BaseModel):
    title: str
    description: Optional[str] = None
    start_at: datetime
    end_at: datetime
    status: HackathonStatus = HackathonStatus.DRAFT


class HackathonCreate(HackathonBase):
    pass


class HackathonUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    start_at: Optional[datetime] = None
    end_at: Optional[datetime] = None
    status: Optional[HackathonStatus] = None


class HackathonResponse(HackathonBase):
    id: int
    created_by: int
    creator: Optional[UserResponse] = None

    class Config:
        from_attributes = True

