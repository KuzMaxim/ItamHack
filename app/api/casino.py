from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from core.database import get_db
from core.dependencies import get_current_user
from services.casino_service import CasinoService
from schemas.casino import (
    CasinoBetCreate,
    CasinoBetResponse,
    CasinoWheelSpinRequest,
    CasinoWheelSpinResponse,
    CasinoSlotSpinRequest,
    CasinoSlotSpinResponse,
    CasinoCoefficientResponse,
)
from models.user import User

router = APIRouter(prefix="/casino", tags=["casino"])


@router.post("/wheel/spin", response_model=CasinoWheelSpinResponse)
async def spin_wheel(
    request: CasinoWheelSpinRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Крутить колесо фортуны"""
    service = CasinoService(db)
    return await service.spin_wheel(current_user.id, request.bet_amount)


@router.get("/bets", response_model=list[CasinoBetResponse])
async def get_my_bets(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Получить историю ставок пользователя"""
    service = CasinoService(db)
    return await service.get_user_bets(current_user.id)


@router.post("/slot/spin", response_model=CasinoSlotSpinResponse)
async def spin_slot(
    request: CasinoSlotSpinRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Крутить однорукого бандита"""
    service = CasinoService(db)
    result = await service.spin_slot(current_user.id, request.bet_amount)
    return CasinoSlotSpinResponse(**result)


@router.get("/coefficients", response_model=list[CasinoCoefficientResponse])
async def get_coefficients(
    db: AsyncSession = Depends(get_db),
):
    """Получить коэффициенты для всех игр"""
    service = CasinoService(db)
    return await service.get_coefficients()

