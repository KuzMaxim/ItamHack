from pydantic import BaseModel
from typing import Optional, List
from models.team import TeamStatus
from schemas.user import UserResponse


class TeamMemberResponse(BaseModel):
    id: int
    user_id: int
    is_captain: bool
    role_in_team: Optional[str] = None
    user: Optional[UserResponse] = None

    class Config:
        from_attributes = True


class TeamBase(BaseModel):
    name: str
    description: Optional[str] = None
    status: TeamStatus = TeamStatus.ACTIVE


class TeamCreate(TeamBase):
    pass


class TeamUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    status: Optional[TeamStatus] = None


class TeamResponse(TeamBase):
    id: int
    hackathon_id: int
    created_by: int
    members: List[TeamMemberResponse] = []

    class Config:
        from_attributes = True

