from pydantic import BaseModel
from typing import Optional, List
from schemas.skill import SkillResponse
from schemas.user import UserResponse


class ParticipantProfileBase(BaseModel):
    bio: Optional[str] = None
    desired_role: Optional[str] = None
    experience_level: Optional[str] = None
    is_visible: bool = True
    skill_names: Optional[List[str]] = None


class ParticipantProfileCreate(ParticipantProfileBase):
    pass


class ParticipantProfileUpdate(BaseModel):
    bio: Optional[str] = None
    desired_role: Optional[str] = None
    experience_level: Optional[str] = None
    is_visible: Optional[bool] = None
    skill_names: Optional[List[str]] = None


class ParticipantProfileResponse(BaseModel):
    id: int
    user_id: int
    hackathon_id: int
    bio: Optional[str] = None
    desired_role: Optional[str] = None
    experience_level: Optional[str] = None
    is_visible: bool
    skills: List[SkillResponse] = []
    user: Optional[UserResponse] = None

    class Config:
        from_attributes = True

