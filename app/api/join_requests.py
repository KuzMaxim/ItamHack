from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from core.database import get_db
from core.dependencies import get_current_user
from services.join_request_service import JoinRequestService
from schemas.join_request import JoinRequestResponse
from models.user import User

router = APIRouter(tags=["join-requests"])


@router.post("/teams/{team_id}/join-requests", response_model=JoinRequestResponse)
async def create_join_request(
    team_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    service = JoinRequestService(db)
    return await service.create_join_request(team_id, current_user.id)


@router.get("/teams/{team_id}/join-requests", response_model=list[JoinRequestResponse])
async def get_team_join_requests(
    team_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    service = JoinRequestService(db)
    return await service.get_team_join_requests(team_id, current_user.id)


@router.post("/join-requests/{request_id}/approve", response_model=JoinRequestResponse)
async def approve_join_request(
    request_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    service = JoinRequestService(db)
    return await service.approve_join_request(request_id, current_user.id)


@router.post("/join-requests/{request_id}/reject", response_model=JoinRequestResponse)
async def reject_join_request(
    request_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    service = JoinRequestService(db)
    return await service.reject_join_request(request_id, current_user.id)


