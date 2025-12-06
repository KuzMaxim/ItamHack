from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from core.database import get_db
from core.dependencies import get_current_user, get_current_organizer
from services.hackathon_service import HackathonService
from schemas.hackathon import (
    HackathonResponse,
    HackathonCreate,
    HackathonUpdate,
)
from models.user import User

router = APIRouter(prefix="/hackathons", tags=["hackathons"])


@router.get("", response_model=list[HackathonResponse])
async def get_hackathons(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    service = HackathonService(db)
    return await service.get_hackathons(skip=skip, limit=limit)


@router.get("/{hackathon_id}", response_model=HackathonResponse)
async def get_hackathon(
    hackathon_id: int,
    db: AsyncSession = Depends(get_db),
):
    service = HackathonService(db)
    return await service.get_hackathon(hackathon_id)


@router.post("", response_model=HackathonResponse)
async def create_hackathon(
    hackathon_data: HackathonCreate,
    current_user: User = Depends(get_current_organizer),
    db: AsyncSession = Depends(get_db),
):
    service = HackathonService(db)
    return await service.create_hackathon(hackathon_data, current_user.id)


@router.patch("/{hackathon_id}", response_model=HackathonResponse)
async def update_hackathon(
    hackathon_id: int,
    update_data: HackathonUpdate,
    current_user: User = Depends(get_current_organizer),
    db: AsyncSession = Depends(get_db),
):
    service = HackathonService(db)
    return await service.update_hackathon(hackathon_id, update_data, current_user.id)


@router.delete("/{hackathon_id}")
async def delete_hackathon(
    hackathon_id: int,
    current_user: User = Depends(get_current_organizer),
    db: AsyncSession = Depends(get_db),
):
    """Организатор может удалить хакатон"""
    service = HackathonService(db)
    await service.delete_hackathon(hackathon_id)
    return {"message": "Hackathon deleted successfully"}


