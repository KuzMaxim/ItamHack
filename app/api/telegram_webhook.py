from fastapi import APIRouter, Request, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from core.database import get_db
from core.telegram_bot import get_telegram_bot
from services.telegram_bot_service import TelegramBotService
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/telegram", tags=["telegram"])


@router.post("/webhook")
async def telegram_webhook(
    request: Request,
    db: AsyncSession = Depends(get_db)
):
    """
    Webhook endpoint для получения обновлений от Telegram.
    Альтернатива polling - можно использовать вместо него.
    """
    try:
        update = await request.json()
        bot = await get_telegram_bot()
        if bot:
            await bot.process_update(update)
        return {"ok": True}
    except Exception as e:
        logger.error(f"Error processing webhook: {e}")
        return {"ok": False, "error": str(e)}

