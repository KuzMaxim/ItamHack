from sqlalchemy.ext.asyncio import AsyncSession
from repositories.notification_repository import NotificationRepository
from schemas.notification import NotificationResponse
from fastapi import HTTPException, status


class NotificationService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.notification_repo = NotificationRepository(db)

    async def get_user_notifications(
        self, user_id: int, skip: int = 0, limit: int = 100, unread_only: bool = False
    ) -> list[NotificationResponse]:
        notifications = await self.notification_repo.get_by_user(
            user_id, skip=skip, limit=limit, unread_only=unread_only
        )
        return [NotificationResponse.model_validate(n) for n in notifications]

    async def mark_as_read(self, notification_id: int, user_id: int) -> bool:
        success = await self.notification_repo.mark_as_read(notification_id, user_id)
        if not success:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Notification not found",
            )
        return success

