from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Float, Enum as SQLEnum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from core.database import Base
import enum


class CasinoGameType(str, enum.Enum):
    WHEEL = "wheel"  # Колесо фортуны
    DICE = "dice"    # Кости
    SLOT = "slot"    # Слоты


class CasinoBet(Base):
    __tablename__ = "casino_bets"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    game_type = Column(SQLEnum(CasinoGameType, native_enum=False, length=50), nullable=False)
    bet_amount = Column(Integer, nullable=False)  # Сумма ставки в монетах
    multiplier = Column(Float, nullable=False)  # Коэффициент выигрыша
    win_amount = Column(Integer, nullable=True)  # Выигрыш (null если проигрыш)
    result = Column(String, nullable=True)  # Результат игры (например, сектор колеса)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    # Relationships
    user = relationship("User", back_populates="casino_bets")


class CasinoCoefficient(Base):
    """Коэффициенты для разных игр"""
    __tablename__ = "casino_coefficients"

    id = Column(Integer, primary_key=True, index=True)
    game_type = Column(SQLEnum(CasinoGameType, native_enum=False, length=50), nullable=False, unique=True)
    coefficients = Column(String, nullable=False)  # JSON строка с коэффициентами
    # Например для колеса: {"sector_1": 2.0, "sector_2": 5.0, "sector_3": 10.0, "sector_4": 0.0}
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

