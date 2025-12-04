from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from core.database import get_db
from core.dependencies import get_current_user
from services.team_invitation_service import TeamInvitationService
from schemas.team_invitation import (
    TeamInvitationResponse,
    TeamInvitationCreate,
)
from models.user import User

router = APIRouter(tags=["invitations"])


@router.post("/teams/{team_id}/invitations", response_model=TeamInvitationResponse)
async def create_invitation(
    team_id: int,
    invitation_data: TeamInvitationCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    service = TeamInvitationService(db)
    return await service.create_invitation(team_id, invitation_data, current_user.id)


@router.get("/me/invitations", response_model=list[TeamInvitationResponse])
async def get_my_invitations(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    service = TeamInvitationService(db)
    return await service.get_user_invitations(current_user.id)


@router.post("/invitations/{invitation_id}/accept", response_model=TeamInvitationResponse)
async def accept_invitation(
    invitation_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    service = TeamInvitationService(db)
    return await service.accept_invitation(invitation_id, current_user.id)


@router.post("/invitations/{invitation_id}/reject", response_model=TeamInvitationResponse)
async def reject_invitation(
    invitation_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    service = TeamInvitationService(db)
    return await service.reject_invitation(invitation_id, current_user.id)