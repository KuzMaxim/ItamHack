from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from core.database import get_db
from core.dependencies import get_current_admin
from services.hackathon_service import HackathonService
from services.team_service import TeamService
from services.participant_profile_service import ParticipantProfileService
from services.user_service import UserService
from schemas.hackathon import HackathonResponse, HackathonCreate, HackathonUpdate
from schemas.team import TeamResponse, TeamUpdate
from schemas.participant_profile import ParticipantProfileResponse
from schemas.user import UserResponse
from models.user import User

router = APIRouter(prefix="/admin", tags=["admin"])


# ============ Hackathons ============
@router.post("/hackathons", response_model=HackathonResponse)
async def admin_create_hackathon(
    hackathon_data: HackathonCreate,
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    """Админ может создать хакатон"""
    service = HackathonService(db)
    return await service.create_hackathon(hackathon_data, current_user.id)


@router.patch("/hackathons/{hackathon_id}", response_model=HackathonResponse)
async def admin_update_hackathon(
    hackathon_id: int,
    update_data: HackathonUpdate,
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    """Админ может обновить любой хакатон"""
    service = HackathonService(db)
    return await service.update_hackathon(hackathon_id, update_data, current_user.id)


@router.delete("/hackathons/{hackathon_id}")
async def admin_delete_hackathon(
    hackathon_id: int,
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    """Админ может удалить любой хакатон"""
    service = HackathonService(db)
    await service.delete_hackathon(hackathon_id)
    return {"message": "Hackathon deleted successfully"}


# ============ Teams ============
@router.patch("/teams/{team_id}", response_model=TeamResponse)
async def admin_update_team(
    team_id: int,
    update_data: TeamUpdate,
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    """Админ может обновить любую команду"""
    service = TeamService(db)
    return await service.update_team(team_id, update_data, current_user.id)


@router.delete("/teams/{team_id}")
async def admin_delete_team(
    team_id: int,
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    """Админ может удалить любую команду"""
    service = TeamService(db)
    await service.delete_team(team_id)
    return {"message": "Team deleted successfully"}


# ============ Participants ============
@router.delete("/participants/{profile_id}")
async def admin_delete_participant_profile(
    profile_id: int,
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    """Админ может удалить анкету участника"""
    service = ParticipantProfileService(db)
    await service.delete_profile(profile_id)
    return {"message": "Participant profile deleted successfully"}


@router.patch("/participants/{profile_id}", response_model=ParticipantProfileResponse)
async def admin_update_participant_profile(
    profile_id: int,
    update_data: dict,
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    """Админ может обновить анкету участника"""
    service = ParticipantProfileService(db)
    # TODO: Добавить схему для обновления профиля админом
    # return await service.update_profile(profile_id, update_data)
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Not implemented yet",
    )


# ============ Users ============
@router.patch("/users/{user_id}/block")
async def admin_block_user(
    user_id: int,
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    """Заблокировать пользователя"""
    service = UserService(db)
    await service.block_user(user_id)
    return {"message": "User blocked successfully"}


@router.patch("/users/{user_id}/unblock")
async def admin_unblock_user(
    user_id: int,
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    """Разблокировать пользователя"""
    service = UserService(db)
    await service.unblock_user(user_id)
    return {"message": "User unblocked successfully"}


@router.post("/users/fake")
async def admin_create_fake_users(
    count: int = 10,
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    """Создать фальшивых пользователей"""
    service = UserService(db)
    users = await service.create_fake_users(count)
    return {"message": f"Created {len(users)} fake users", "users": [UserResponse.model_validate(u) for u in users]}

