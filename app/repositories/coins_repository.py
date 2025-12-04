from typing import Optional, List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from models.marketplace import CoinTransaction


class CoinsRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def create_transaction(self, transaction: CoinTransaction) -> CoinTransaction:
        self.session.add(transaction)
        await self.session.commit()
        await self.session.refresh(transaction)
        return transaction

    async def get_transaction_by_payment_id(self, payment_id: str) -> Optional[CoinTransaction]:
        result = await self.session.execute(
            select(CoinTransaction).where(CoinTransaction.payment_id == payment_id)
        )
        return result.scalar_one_or_none()

    async def get_user_transactions(self, user_id: int) -> List[CoinTransaction]:
        result = await self.session.execute(
            select(CoinTransaction)
            .where(CoinTransaction.user_id == user_id)
            .order_by(CoinTransaction.created_at.desc())
        )
        return result.scalars().all()

