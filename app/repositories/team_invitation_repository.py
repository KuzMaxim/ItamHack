from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
from sqlalchemy.orm import selectinload
from repositories.base_repository import BaseRepository
from models.team_invitation import TeamInvitation, InvitationStatus


class TeamInvitationRepository(BaseRepository[TeamInvitation]):
    def __init__(self, session: AsyncSession):
        super().__init__(session, TeamInvitation)

    async def get_pending_by_user(self, user_id: int) -> List[TeamInvitation]:
        result = await self.session.execute(
            select(TeamInvitation)
            .where(
                and_(
                    TeamInvitation.invited_user_id == user_id,
                    TeamInvitation.status == InvitationStatus.PENDING,
                )
            )
            .options(
                selectinload(TeamInvitation.team).selectinload("hackathon"),
                selectinload(TeamInvitation.team).selectinload("members"),
            )
        )
        return result.scalars().all()

    async def get_pending_by_team_and_user(
        self, team_id: int, user_id: int
    ) -> Optional[TeamInvitation]:
        result = await self.session.execute(
            select(TeamInvitation).where(
                and_(
                    TeamInvitation.team_id == team_id,
                    TeamInvitation.invited_user_id == user_id,
                    TeamInvitation.status == InvitationStatus.PENDING,
                )
            )
        )
        return result.scalar_one_or_none()

