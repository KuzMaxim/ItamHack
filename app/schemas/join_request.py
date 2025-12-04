from pydantic import BaseModel
from typing import Optional
from models.join_request import JoinRequestStatus
from schemas.user import UserResponse
from schemas.team import TeamResponse


class JoinRequestCreate(BaseModel):
    pass


class JoinRequestResponse(BaseModel):
    id: int
    team_id: int
    user_id: int
    status: JoinRequestStatus
    user: Optional[UserResponse] = None
    team: Optional[TeamResponse] = None

    class Config:
        from_attributes = True

