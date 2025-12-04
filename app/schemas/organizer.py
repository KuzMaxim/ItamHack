from pydantic import BaseModel
from typing import List, Dict, Any
from schemas.participant_profile import ParticipantProfileResponse
from schemas.team import TeamResponse


class AssignUserRequest(BaseModel):
    user_id: int
    team_id: int
    role_in_team: str = "member"
    is_captain: bool = False


class StatsSummaryResponse(BaseModel):
    total_participants: int
    total_teams: int
    unassigned_participants: int
    average_team_size: float


class SkillsStatsResponse(BaseModel):
    skill_name: str
    count: int

