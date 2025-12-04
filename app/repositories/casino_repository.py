from typing import Optional, List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from repositories.base_repository import BaseRepository
from models.casino import CasinoBet, CasinoCoefficient, CasinoGameType


class CasinoRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def create_bet(self, bet: CasinoBet) -> CasinoBet:
        self.session.add(bet)
        await self.session.commit()
        await self.session.refresh(bet)
        return bet

    async def get_user_bets(self, user_id: int, limit: int = 100) -> List[CasinoBet]:
        result = await self.session.execute(
            select(CasinoBet)
            .where(CasinoBet.user_id == user_id)
            .order_by(CasinoBet.created_at.desc())
            .limit(limit)
        )
        return result.scalars().all()

    async def get_coefficients(self, game_type: CasinoGameType) -> Optional[CasinoCoefficient]:
        result = await self.session.execute(
            select(CasinoCoefficient).where(CasinoCoefficient.game_type == game_type)
        )
        return result.scalar_one_or_none()

    async def get_all_coefficients(self) -> List[CasinoCoefficient]:
        result = await self.session.execute(select(CasinoCoefficient))
        return result.scalars().all()

    async def create_coefficients(self, game_type: CasinoGameType, coefficients: str) -> CasinoCoefficient:
        coeff = CasinoCoefficient(game_type=game_type, coefficients=coefficients)
        self.session.add(coeff)
        await self.session.commit()
        await self.session.refresh(coeff)
        return coeff

