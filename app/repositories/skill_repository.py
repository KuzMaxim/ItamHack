from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from repositories.base_repository import BaseRepository
from models.skill import Skill


class SkillRepository(BaseRepository[Skill]):
    def __init__(self, session: AsyncSession):
        super().__init__(session, Skill)

    async def get_by_name(self, name: str) -> Optional[Skill]:
        result = await self.session.execute(
            select(Skill).where(Skill.name == name)
        )
        return result.scalar_one_or_none()

    async def get_or_create_by_name(self, name: str) -> Skill:
        skill = await self.get_by_name(name)
        if skill:
            return skill
        skill = Skill(name=name)
        return await self.create(skill)

    async def get_by_names(self, names: List[str]) -> List[Skill]:
        result = await self.session.execute(
            select(Skill).where(Skill.name.in_(names))
        )
        return result.scalars().all()

