from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
from sqlalchemy.orm import selectinload
from repositories.base_repository import BaseRepository
from models.team import Team


class TeamRepository(BaseRepository[Team]):
    def __init__(self, session: AsyncSession):
        super().__init__(session, Team)

    async def get_by_hackathon(
        self, hackathon_id: int, skip: int = 0, limit: int = 100
    ) -> List[Team]:
        result = await self.session.execute(
            select(Team)
            .where(Team.hackathon_id == hackathon_id)
            .options(selectinload(Team.members).selectinload("user"))
            .offset(skip)
            .limit(limit)
        )
        return result.scalars().all()

    async def get_by_id_with_members(self, team_id: int) -> Optional[Team]:
        result = await self.session.execute(
            select(Team)
            .where(Team.id == team_id)
            .options(
                selectinload(Team.members).selectinload("user"),
                selectinload(Team.hackathon),
            )
        )
        return result.scalar_one_or_none()

    async def get_user_team_in_hackathon(
        self, user_id: int, hackathon_id: int
    ) -> Optional[Team]:
        from models.team_member import TeamMember
        result = await self.session.execute(
            select(Team)
            .join(TeamMember)
            .where(
                and_(
                    TeamMember.user_id == user_id,
                    Team.hackathon_id == hackathon_id,
                )
            )
            .options(selectinload(Team.members).selectinload("user"))
        )
        return result.scalar_one_or_none()

