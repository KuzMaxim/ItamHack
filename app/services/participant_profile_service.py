from sqlalchemy.ext.asyncio import AsyncSession
from repositories.participant_profile_repository import ParticipantProfileRepository
from repositories.skill_repository import SkillRepository
from repositories.hackathon_repository import HackathonRepository
from schemas.participant_profile import (
    ParticipantProfileCreate,
    ParticipantProfileUpdate,
    ParticipantProfileResponse,
)
from models.participant_profile import ParticipantProfile
from fastapi import HTTPException, status


class ParticipantProfileService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.profile_repo = ParticipantProfileRepository(db)
        self.skill_repo = SkillRepository(db)
        self.hackathon_repo = HackathonRepository(db)

    async def get_profile(
        self, hackathon_id: int, user_id: int
    ) -> ParticipantProfileResponse:
        profile = await self.profile_repo.get_by_user_and_hackathon(user_id, hackathon_id)
        if not profile:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Profile not found",
            )
        return ParticipantProfileResponse.model_validate(profile)

    async def create_profile(
        self, hackathon_id: int, user_id: int, profile_data: ParticipantProfileCreate
    ) -> ParticipantProfileResponse:
        # Check if hackathon exists
        hackathon = await self.hackathon_repo.get_by_id(hackathon_id)
        if not hackathon:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Hackathon not found",
            )

        # Check if profile already exists
        existing = await self.profile_repo.get_by_user_and_hackathon(user_id, hackathon_id)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Profile already exists",
            )

        profile_dict = profile_data.dict(exclude={"skill_names"})
        profile = ParticipantProfile(**profile_dict, user_id=user_id, hackathon_id=hackathon_id)

        # Handle skills
        if profile_data.skill_names:
            skills = []
            for skill_name in profile_data.skill_names:
                skill = await self.skill_repo.get_or_create_by_name(skill_name)
                skills.append(skill)
            profile.skills = skills

        created = await self.profile_repo.create(profile)
        return ParticipantProfileResponse.model_validate(created)

    async def update_profile(
        self,
        hackathon_id: int,
        user_id: int,
        update_data: ParticipantProfileUpdate,
    ) -> ParticipantProfileResponse:
        profile = await self.profile_repo.get_by_user_and_hackathon(user_id, hackathon_id)
        if not profile:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Profile not found",
            )

        update_dict = update_data.dict(exclude_unset=True, exclude={"skill_names"})

        # Handle skills update
        if "skill_names" in update_data.dict(exclude_unset=True):
            skills = []
            for skill_name in update_data.skill_names or []:
                skill = await self.skill_repo.get_or_create_by_name(skill_name)
                skills.append(skill)
            profile.skills = skills

        if update_dict:
            updated = await self.profile_repo.update(profile.id, **update_dict)
            await self.db.refresh(updated)
            return ParticipantProfileResponse.model_validate(updated)

        await self.db.refresh(profile)
        return ParticipantProfileResponse.model_validate(profile)

    async def search_participants(
        self,
        hackathon_id: int,
        skills: list[str] = None,
        role: str = None,
        free_only: bool = False,
        search: str = None,
        skip: int = 0,
        limit: int = 100,
    ) -> list[ParticipantProfileResponse]:
        profiles = await self.profile_repo.search_participants(
            hackathon_id=hackathon_id,
            skills=skills,
            role=role,
            free_only=free_only,
            search=search,
            skip=skip,
            limit=limit,
        )
        return [ParticipantProfileResponse.model_validate(p) for p in profiles]

    async def delete_profile(self, profile_id: int) -> None:
        """Удаляет анкету участника (только для админов)"""
        profile = await self.profile_repo.get_by_id(profile_id)
        if not profile:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Profile not found",
            )
        await self.profile_repo.delete(profile_id)

