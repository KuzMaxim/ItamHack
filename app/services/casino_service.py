from sqlalchemy.ext.asyncio import AsyncSession
from repositories.casino_repository import CasinoRepository
from repositories.user_repository import UserRepository
from schemas.casino import CasinoWheelSpinResponse, CasinoBetResponse, CasinoCoefficientResponse
from models.casino import CasinoBet, CasinoGameType, CasinoCoefficient
from fastapi import HTTPException, status
import json
import random
import logging

logger = logging.getLogger(__name__)


class CasinoService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.casino_repo = CasinoRepository(db)
        self.user_repo = UserRepository(db)

    async def spin_wheel(self, user_id: int, bet_amount: int) -> CasinoWheelSpinResponse:
        """Крутить колесо фортуны"""
        # Проверяем баланс пользователя
        user = await self.user_repo.get_by_id(user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found",
            )
        
        if user.coins < bet_amount:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Insufficient coins",
            )
        
        # Получаем коэффициенты для колеса
        coefficients_data = await self.casino_repo.get_coefficients(CasinoGameType.WHEEL)
        if not coefficients_data:
            # Создаем дефолтные коэффициенты
            default_coefficients = {
                "sector_1": 2.0,  # x2
                "sector_2": 3.0,  # x3
                "sector_3": 5.0,  # x5
                "sector_4": 10.0,  # x10
                "sector_5": 0.0,  # проигрыш
            }
            coefficients_data = await self.casino_repo.create_coefficients(
                CasinoGameType.WHEEL, json.dumps(default_coefficients)
            )
        
        coefficients = json.loads(coefficients_data.coefficients)
        
        # Выбираем случайный сектор с учетом вероятностей
        sectors = list(coefficients.keys())
        weights = [abs(coeff) if coeff > 0 else 0.1 for coeff in coefficients.values()]
        sector = random.choices(sectors, weights=weights, k=1)[0]
        
        multiplier = coefficients[sector]
        win_amount = int(bet_amount * multiplier) if multiplier > 0 else 0
        
        # Списываем ставку
        user.coins -= bet_amount
        if win_amount > 0:
            user.coins += win_amount
        
        await self.db.commit()
        await self.db.refresh(user)
        
        # Создаем запись о ставке
        bet = CasinoBet(
            user_id=user_id,
            game_type=CasinoGameType.WHEEL,
            bet_amount=bet_amount,
            multiplier=multiplier,
            win_amount=win_amount if win_amount > 0 else None,
            result=sector,
        )
        created_bet = await self.casino_repo.create_bet(bet)
        
        return CasinoWheelSpinResponse(
            bet=CasinoBetResponse.model_validate(created_bet),
            sector=sector,
            win=win_amount > 0,
            win_amount=win_amount,
        )

    async def get_user_bets(self, user_id: int) -> list[CasinoBetResponse]:
        """Получить историю ставок пользователя"""
        bets = await self.casino_repo.get_user_bets(user_id)
        return [CasinoBetResponse.model_validate(bet) for bet in bets]

    async def get_coefficients(self) -> list[CasinoCoefficientResponse]:
        """Получить все коэффициенты"""
        coefficients = await self.casino_repo.get_all_coefficients()
        return [CasinoCoefficientResponse.model_validate(c) for c in coefficients]

