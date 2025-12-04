from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from core.database import get_db
from core.dependencies import get_current_user
from services.participant_profile_service import ParticipantProfileService
from schemas.participant_profile import (
    ParticipantProfileResponse,
    ParticipantProfileCreate,
    ParticipantProfileUpdate,
)
from models.user import User

router = APIRouter(prefix="/hackathons", tags=["profiles"])


@router.get("/{hackathon_id}/me/profile", response_model=ParticipantProfileResponse)
async def get_my_profile(
    hackathon_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    service = ParticipantProfileService(db)
    return await service.get_profile(hackathon_id, current_user.id)


@router.post("/{hackathon_id}/me/profile", response_model=ParticipantProfileResponse)
async def create_my_profile(
    hackathon_id: int,
    profile_data: ParticipantProfileCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    service = ParticipantProfileService(db)
    return await service.create_profile(hackathon_id, current_user.id, profile_data)


@router.patch("/{hackathon_id}/me/profile", response_model=ParticipantProfileResponse)
async def update_my_profile(
    hackathon_id: int,
    update_data: ParticipantProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    service = ParticipantProfileService(db)
    return await service.update_profile(hackathon_id, current_user.id, update_data)


@router.get("/{hackathon_id}/participants", response_model=list[ParticipantProfileResponse])
async def search_participants(
    hackathon_id: int,
    skills: list[str] = Query(None),
    role: str = Query(None),
    free_only: bool = Query(False),
    search: str = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    service = ParticipantProfileService(db)
    return await service.search_participants(
        hackathon_id=hackathon_id,
        skills=skills,
        role=role,
        free_only=free_only,
        search=search,
        skip=skip,
        limit=limit,
    )


