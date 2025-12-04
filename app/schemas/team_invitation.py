from pydantic import BaseModel
from typing import Optional
from models.team_invitation import InvitationStatus
from schemas.team import TeamResponse


class TeamInvitationBase(BaseModel):
    message: Optional[str] = None


class TeamInvitationCreate(TeamInvitationBase):
    invited_user_id: int


class TeamInvitationResponse(BaseModel):
    id: int
    team_id: int
    invited_user_id: int
    status: InvitationStatus
    message: Optional[str] = None
    team: Optional[TeamResponse] = None

    class Config:
        from_attributes = True

