from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from core.database import get_db
from core.dependencies import get_current_user
from services.coins_service import CoinsService
from schemas.marketplace import CoinTransactionCreate, CoinTransactionResponse
from models.user import User

router = APIRouter(prefix="/coins", tags=["coins"])


@router.post("/deposit", response_model=CoinTransactionResponse)
async def deposit_coins(
    transaction_data: CoinTransactionCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Создать транзакцию пополнения монет"""
    service = CoinsService(db)
    return await service.create_deposit_transaction(current_user.id, transaction_data)


@router.post("/deposit/telegram-stars", response_model=CoinTransactionResponse)
async def deposit_via_telegram_stars(
    amount: int,
    payment_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Пополнить через Telegram Stars (webhook от Telegram)"""
    service = CoinsService(db)
    return await service.process_telegram_stars_payment(current_user.id, amount, payment_id)


@router.post("/deposit/telegram-stars/webhook", response_model=CoinTransactionResponse)
async def deposit_via_telegram_stars_webhook(
    data: dict,
    db: AsyncSession = Depends(get_db),
):
    """Webhook для Telegram Stars (без авторизации, проверка через Telegram)"""
    # TODO: Добавить проверку подписи от Telegram
    user_id = data.get("user_id")
    amount = data.get("amount")
    payment_id = data.get("payment_id")
    
    if not user_id or not amount or not payment_id:
        raise HTTPException(
            status_code=400,
            detail="Missing required fields",
        )
    
    service = CoinsService(db)
    return await service.process_telegram_stars_payment(user_id, amount, payment_id)


@router.get("/transactions", response_model=list[CoinTransactionResponse])
async def get_my_transactions(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Получить историю транзакций"""
    service = CoinsService(db)
    return await service.get_user_transactions(current_user.id)

