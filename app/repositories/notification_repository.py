from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from repositories.base_repository import BaseRepository
from models.notification import Notification


class NotificationRepository(BaseRepository[Notification]):
    def __init__(self, session: AsyncSession):
        super().__init__(session, Notification)

    async def get_by_user(
        self, user_id: int, skip: int = 0, limit: int = 100, unread_only: bool = False
    ) -> List[Notification]:
        query = select(Notification).where(Notification.user_id == user_id)
        if unread_only:
            query = query.where(Notification.is_read == False)
        query = query.order_by(Notification.id.desc()).offset(skip).limit(limit)
        result = await self.session.execute(query)
        return result.scalars().all()

    async def mark_as_read(self, notification_id: int, user_id: int) -> bool:
        notification = await self.get_by_id(notification_id)
        if notification and notification.user_id == user_id:
            notification.is_read = True
            await self.session.commit()
            return True
        return False

