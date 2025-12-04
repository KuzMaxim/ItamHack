from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from repositories.base_repository import BaseRepository
from models.hackathon import Hackathon, HackathonStatus


class HackathonRepository(BaseRepository[Hackathon]):
    def __init__(self, session: AsyncSession):
        super().__init__(session, Hackathon)

    async def get_published(self, skip: int = 0, limit: int = 100) -> List[Hackathon]:
        result = await self.session.execute(
            select(Hackathon)
            .where(Hackathon.status == HackathonStatus.PUBLISHED)
            .offset(skip)
            .limit(limit)
            .order_by(Hackathon.start_at.desc())
        )
        return result.scalars().all()

    async def get_all_with_creator(self, skip: int = 0, limit: int = 100) -> List[Hackathon]:
        result = await self.session.execute(
            select(Hackathon)
            .options(selectinload(Hackathon.creator))
            .offset(skip)
            .limit(limit)
            .order_by(Hackathon.start_at.desc())
        )
        return result.scalars().all()

