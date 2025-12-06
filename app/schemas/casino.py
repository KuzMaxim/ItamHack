from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from models.casino import CasinoGameType


class CasinoBetCreate(BaseModel):
    game_type: CasinoGameType
    bet_amount: int


class CasinoBetResponse(BaseModel):
    id: int
    user_id: int
    game_type: CasinoGameType
    bet_amount: int
    multiplier: float
    win_amount: Optional[int]
    result: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


class CasinoCoefficientResponse(BaseModel):
    id: int
    game_type: CasinoGameType
    coefficients: str  # JSON string
    updated_at: datetime

    class Config:
        from_attributes = True


class CasinoWheelSpinRequest(BaseModel):
    bet_amount: int


class CasinoWheelSpinResponse(BaseModel):
    bet: CasinoBetResponse
    sector: str
    win: bool
    win_amount: int


class CasinoSlotSpinRequest(BaseModel):
    bet_amount: int


class CasinoSlotSpinResponse(BaseModel):
    bet: CasinoBetResponse
    reels: list[str]
    win: bool
    win_amount: int
