from sqlalchemy.ext.asyncio import AsyncSession
from repositories.hackathon_repository import HackathonRepository
from repositories.user_repository import UserRepository
from schemas.hackathon import HackathonCreate, HackathonUpdate, HackathonResponse
from models.hackathon import Hackathon
from fastapi import HTTPException, status
from datetime import datetime


class HackathonService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.hackathon_repo = HackathonRepository(db)
        self.user_repo = UserRepository(db)

    async def get_hackathons(self, skip: int = 0, limit: int = 100) -> list[HackathonResponse]:
        hackathons = await self.hackathon_repo.get_published(skip=skip, limit=limit)
        return [HackathonResponse.model_validate(h) for h in hackathons]

    async def get_hackathon(self, hackathon_id: int) -> HackathonResponse:
        hackathon = await self.hackathon_repo.get_by_id(hackathon_id)
        if not hackathon:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Hackathon not found",
            )
        return HackathonResponse.model_validate(hackathon)

    async def create_hackathon(
        self, hackathon_data: HackathonCreate, creator_id: int
    ) -> HackathonResponse:
        data = hackathon_data.dict()
        # Убираем timezone из datetime для совместимости с TIMESTAMP WITHOUT TIME ZONE
        if 'start_at' in data and data['start_at']:
            if isinstance(data['start_at'], datetime) and data['start_at'].tzinfo:
                data['start_at'] = data['start_at'].replace(tzinfo=None)
        if 'end_at' in data and data['end_at']:
            if isinstance(data['end_at'], datetime) and data['end_at'].tzinfo:
                data['end_at'] = data['end_at'].replace(tzinfo=None)
        hackathon = Hackathon(**data, created_by=creator_id)
        created = await self.hackathon_repo.create(hackathon)
        return HackathonResponse.model_validate(created)

    async def update_hackathon(
        self, hackathon_id: int, update_data: HackathonUpdate, user_id: int
    ) -> HackathonResponse:
        hackathon = await self.hackathon_repo.get_by_id(hackathon_id)
        if not hackathon:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Hackathon not found",
            )
        if hackathon.created_by != user_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not enough permissions",
            )

        update_dict = update_data.dict(exclude_unset=True)
        # Убираем timezone из datetime для совместимости с TIMESTAMP WITHOUT TIME ZONE
        if 'start_at' in update_dict and update_dict['start_at']:
            if isinstance(update_dict['start_at'], datetime) and update_dict['start_at'].tzinfo:
                update_dict['start_at'] = update_dict['start_at'].replace(tzinfo=None)
        if 'end_at' in update_dict and update_dict['end_at']:
            if isinstance(update_dict['end_at'], datetime) and update_dict['end_at'].tzinfo:
                update_dict['end_at'] = update_dict['end_at'].replace(tzinfo=None)
        updated = await self.hackathon_repo.update(hackathon_id, **update_dict)
        return HackathonResponse.model_validate(updated)

    async def delete_hackathon(self, hackathon_id: int) -> None:
        """Удаляет хакатон (только для админов)"""
        hackathon = await self.hackathon_repo.get_by_id(hackathon_id)
        if not hackathon:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Hackathon not found",
            )
        await self.hackathon_repo.delete(hackathon_id)

