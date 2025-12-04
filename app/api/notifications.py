from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from core.database import get_db
from core.dependencies import get_current_user
from services.notification_service import NotificationService
from schemas.notification import NotificationResponse
from models.user import User

router = APIRouter(tags=["notifications"])


@router.get("/me/notifications", response_model=list[NotificationResponse])
async def get_my_notifications(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    unread_only: bool = Query(False),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    service = NotificationService(db)
    return await service.get_user_notifications(
        current_user.id, skip=skip, limit=limit, unread_only=unread_only
    )


@router.post("/notifications/{notification_id}/read")
async def mark_notification_as_read(
    notification_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    service = NotificationService(db)
    await service.mark_as_read(notification_id, current_user.id)
    return {"message": "Notification marked as read"}


