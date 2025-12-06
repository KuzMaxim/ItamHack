from sqlalchemy.ext.asyncio import AsyncSession
from repositories.coins_repository import CoinsRepository
from repositories.user_repository import UserRepository
from schemas.marketplace import CoinTransactionCreate, CoinTransactionResponse
from models.marketplace import CoinTransaction, PaymentMethod
from fastapi import HTTPException, status
import logging
import uuid

logger = logging.getLogger(__name__)


class CoinsService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.coins_repo = CoinsRepository(db)
        self.user_repo = UserRepository(db)

    async def create_deposit_transaction(
        self, user_id: int, transaction_data: CoinTransactionCreate
    ) -> CoinTransactionResponse:
        """Создать транзакцию пополнения (ожидает подтверждения платежа)"""
        # Преобразуем строку в PaymentMethod enum
        try:
            payment_method = PaymentMethod(transaction_data.payment_method)
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid payment method. Use 'crypto' or 'telegram_stars'",
            )
        
        payment_id = str(uuid.uuid4())
        transaction = CoinTransaction(
            user_id=user_id,
            amount=transaction_data.amount,
            payment_method=payment_method,
            payment_id=payment_id,
            status="pending",
        )
        created = await self.coins_repo.create_transaction(transaction)
        
        # Если оплата через Telegram Stars, отправляем инвойс боту
        if payment_method == PaymentMethod.TELEGRAM_STARS:
            user = await self.user_repo.get_by_id(user_id)
            if user and user.telegram_id:
                from core.telegram_bot import get_telegram_bot
                bot = await get_telegram_bot()
                if bot:
                    await bot.send_invoice_stars(
                        chat_id=user.telegram_id,
                        title="Пополнение баланса",
                        description=f"Пополнение баланса на {transaction_data.amount} монет",
                        payload=payment_id,
                        amount=transaction_data.amount,  # 1 звезда = 1 монета
                    )
        
        return CoinTransactionResponse.model_validate(created)

    async def process_telegram_stars_payment(
        self, user_id: int, amount: int, payment_id: str
    ) -> CoinTransactionResponse:
        """Обработать платеж через Telegram Stars"""
        # Проверяем, не обработан ли уже этот платеж
        existing = await self.coins_repo.get_transaction_by_payment_id(payment_id)
        if existing and existing.status == "completed":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Payment already processed",
            )
        
        # Создаем или обновляем транзакцию
        if existing:
            transaction = existing
            transaction.status = "completed"
        else:
            transaction = CoinTransaction(
                user_id=user_id,
                amount=amount,
                payment_method=PaymentMethod.TELEGRAM_STARS,
                payment_id=payment_id,
                status="completed",
            )
            await self.coins_repo.create_transaction(transaction)
        
        # Пополняем баланс пользователя
        user = await self.user_repo.get_by_id(user_id)
        if user:
            user.coins += amount
            await self.db.commit()
            await self.db.refresh(transaction)
        
        return CoinTransactionResponse.model_validate(transaction)

    async def get_user_transactions(
        self, user_id: int
    ) -> list[CoinTransactionResponse]:
        """Получить историю транзакций пользователя"""
        transactions = await self.coins_repo.get_user_transactions(user_id)
        return [CoinTransactionResponse.model_validate(t) for t in transactions]

