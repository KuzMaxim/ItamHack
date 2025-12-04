from fastapi import APIRouter, Depends, Query, Response
from sqlalchemy.ext.asyncio import AsyncSession
from core.database import get_db
from core.dependencies import get_current_organizer
from services.organizer_service import OrganizerService
from schemas.organizer import (
    AssignUserRequest,
    StatsSummaryResponse,
    SkillsStatsResponse,
)
from schemas.participant_profile import ParticipantProfileResponse
from schemas.team import TeamResponse
from models.user import User

router = APIRouter(prefix="/hackathons", tags=["organizer"])


@router.get("/{hackathon_id}/participants/all", response_model=list[ParticipantProfileResponse])
async def get_all_participants(
    hackathon_id: int,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    current_user: User = Depends(get_current_organizer),
    db: AsyncSession = Depends(get_db),
):
    service = OrganizerService(db)
    return await service.get_all_participants(hackathon_id, skip=skip, limit=limit)


@router.get("/{hackathon_id}/teams/all", response_model=list[TeamResponse])
async def get_all_teams(
    hackathon_id: int,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    current_user: User = Depends(get_current_organizer),
    db: AsyncSession = Depends(get_db),
):
    service = OrganizerService(db)
    return await service.get_all_teams(hackathon_id, skip=skip, limit=limit)


@router.get("/{hackathon_id}/participants/unassigned", response_model=list[ParticipantProfileResponse])
async def get_unassigned_participants(
    hackathon_id: int,
    current_user: User = Depends(get_current_organizer),
    db: AsyncSession = Depends(get_db),
):
    service = OrganizerService(db)
    return await service.get_unassigned_participants(hackathon_id)


@router.post("/{hackathon_id}/assign", response_model=TeamResponse)
async def assign_user_to_team(
    hackathon_id: int,
    assign_data: AssignUserRequest,
    current_user: User = Depends(get_current_organizer),
    db: AsyncSession = Depends(get_db),
):
    service = OrganizerService(db)
    return await service.assign_user_to_team(hackathon_id, assign_data)


@router.get("/{hackathon_id}/stats/summary", response_model=StatsSummaryResponse)
async def get_stats_summary(
    hackathon_id: int,
    current_user: User = Depends(get_current_organizer),
    db: AsyncSession = Depends(get_db),
):
    service = OrganizerService(db)
    return await service.get_stats_summary(hackathon_id)


@router.get("/{hackathon_id}/stats/skills", response_model=list[SkillsStatsResponse])
async def get_skills_stats(
    hackathon_id: int,
    current_user: User = Depends(get_current_organizer),
    db: AsyncSession = Depends(get_db),
):
    service = OrganizerService(db)
    return await service.get_skills_stats(hackathon_id)


@router.get("/{hackathon_id}/export/teams.csv")
async def export_teams_csv(
    hackathon_id: int,
    current_user: User = Depends(get_current_organizer),
    db: AsyncSession = Depends(get_db),
):
    service = OrganizerService(db)
    csv_content = await service.export_teams_csv(hackathon_id)
    return Response(
        content=csv_content,
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=teams_{hackathon_id}.csv"},
    )


