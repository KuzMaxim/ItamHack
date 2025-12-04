from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
from sqlalchemy.orm import selectinload
from repositories.base_repository import BaseRepository
from models.join_request import JoinRequest, JoinRequestStatus


class JoinRequestRepository(BaseRepository[JoinRequest]):
    def __init__(self, session: AsyncSession):
        super().__init__(session, JoinRequest)

    async def get_pending_by_team(self, team_id: int) -> List[JoinRequest]:
        result = await self.session.execute(
            select(JoinRequest)
            .where(
                and_(
                    JoinRequest.team_id == team_id,
                    JoinRequest.status == JoinRequestStatus.PENDING,
                )
            )
            .options(selectinload(JoinRequest.user))
        )
        return result.scalars().all()

    async def get_pending_by_team_and_user(
        self, team_id: int, user_id: int
    ) -> Optional[JoinRequest]:
        result = await self.session.execute(
            select(JoinRequest).where(
                and_(
                    JoinRequest.team_id == team_id,
                    JoinRequest.user_id == user_id,
                    JoinRequest.status == JoinRequestStatus.PENDING,
                )
            )
        )
        return result.scalar_one_or_none()

