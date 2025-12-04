from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from core.database import get_db
from core.dependencies import get_current_user
from services.team_service import TeamService
from schemas.team import TeamResponse, TeamCreate, TeamUpdate
from models.user import User

router = APIRouter(prefix="/hackathons", tags=["teams"])


@router.get("/{hackathon_id}/teams", response_model=list[TeamResponse])
async def get_teams(
    hackathon_id: int,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    service = TeamService(db)
    return await service.get_teams(hackathon_id, skip=skip, limit=limit)


@router.post("/{hackathon_id}/teams", response_model=TeamResponse)
async def create_team(
    hackathon_id: int,
    team_data: TeamCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    service = TeamService(db)
    return await service.create_team(hackathon_id, team_data, current_user.id)


@router.get("/teams/{team_id}", response_model=TeamResponse)
async def get_team(
    team_id: int,
    db: AsyncSession = Depends(get_db),
):
    service = TeamService(db)
    return await service.get_team(team_id)


@router.patch("/teams/{team_id}", response_model=TeamResponse)
async def update_team(
    team_id: int,
    update_data: TeamUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    service = TeamService(db)
    return await service.update_team(team_id, update_data, current_user.id)


@router.get("/{hackathon_id}/teams/my", response_model=TeamResponse | None)
async def get_my_team(
    hackathon_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    service = TeamService(db)
    return await service.get_user_team(hackathon_id, current_user.id)


