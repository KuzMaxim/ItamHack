from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from core.database import engine, Base, get_db
from core.telegram_bot import verify_bot_token_on_startup, get_telegram_bot
from services.telegram_bot_service import TelegramBotService
from api import (
    auth,
    users,
    hackathons,
    profiles,
    teams,
    invitations,
    join_requests,
    notifications,
    organizer,
    telegram_webhook,
    casino,
    marketplace,
    coins,
    itamkraken,
)
import asyncio
import logging

logger = logging.getLogger(__name__)

app = FastAPI(title="HackITAM API", version="1.0.0")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # В продакшене указать конкретные домены
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(hackathons.router)
app.include_router(profiles.router)
app.include_router(teams.router)
app.include_router(invitations.router)
app.include_router(join_requests.router)
app.include_router(notifications.router)
app.include_router(organizer.router)
app.include_router(telegram_webhook.router)  # Webhook для Telegram (опционально)
try:
    from api import admin
    app.include_router(admin.router)  # Админ-панель
except ImportError:
    logger.warning("Admin router not found, skipping")
app.include_router(casino.router)  # Казино
app.include_router(marketplace.router)  # Площадка
app.include_router(coins.router)  # Пополнение монет
app.include_router(itamkraken.router)  # ItamКрякен


@app.on_event("startup")
async def startup():
    # Автоматическое создание таблиц при старте
    from core.database import engine, Base
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    logger.info("Database tables created/verified")
    
    # Проверяем валидность токена бота при старте
    try:
        await verify_bot_token_on_startup()
        
        # Регистрируем обработчики команд
        from core.database import AsyncSessionLocal
        async with AsyncSessionLocal() as db:
            bot_service = TelegramBotService(db)
            await bot_service.register_handlers()
        
        # Запускаем polling бота в фоне
        bot = await get_telegram_bot()
        if bot:
            asyncio.create_task(bot.start_polling())
            logger.info("Telegram bot started")
    except ValueError as e:
        logger.error(f"ОШИБКА: {e}")
        # В продакшене можно прервать запуск, здесь только предупреждение
        # sys.exit(1)


@app.on_event("shutdown")
async def shutdown():
    # Останавливаем бота
    bot = await get_telegram_bot()
    if bot:
        bot.stop_polling()
        logger.info("Telegram bot stopped")


@app.get("/")
async def root():
    return {"message": "HackITAM API", "version": "1.0.0"}


@app.get("/health")
async def health():
    return {"status": "ok"}


