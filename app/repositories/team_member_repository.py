from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
from repositories.base_repository import BaseRepository
from models.team_member import TeamMember


class TeamMemberRepository(BaseRepository[TeamMember]):
    def __init__(self, session: AsyncSession):
        super().__init__(session, TeamMember)

    async def get_by_user_and_hackathon(
        self, user_id: int, hackathon_id: int
    ) -> Optional[TeamMember]:
        result = await self.session.execute(
            select(TeamMember).where(
                and_(
                    TeamMember.user_id == user_id,
                    TeamMember.hackathon_id == hackathon_id,
                )
            )
        )
        return result.scalar_one_or_none()

    async def get_by_team(self, team_id: int) -> List[TeamMember]:
        result = await self.session.execute(
            select(TeamMember)
            .where(TeamMember.team_id == team_id)
            .order_by(TeamMember.is_captain.desc())
        )
        return result.scalars().all()

    async def is_captain(self, user_id: int, team_id: int) -> bool:
        result = await self.session.execute(
            select(TeamMember).where(
                and_(
                    TeamMember.user_id == user_id,
                    TeamMember.team_id == team_id,
                    TeamMember.is_captain == True,
                )
            )
        )
        return result.scalar_one_or_none() is not None

