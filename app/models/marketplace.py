from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, Enum as SQLEnum, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from core.database import Base
import enum


class ListingType(str, enum.Enum):
    LLM_TOKEN = "llm_token"  # Токен для LLM
    SERVER_RENTAL = "server_rental"  # Аренда сервера
    HACKATHON_INVITATION = "hackathon_invitation"  # Приглашение в хакатон
    OTHER = "other"  # Другое


class ListingStatus(str, enum.Enum):
    ACTIVE = "active"
    SOLD = "sold"
    CANCELLED = "cancelled"


class MarketplaceListing(Base):
    __tablename__ = "marketplace_listings"

    id = Column(Integer, primary_key=True, index=True)
    seller_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    listing_type = Column(SQLEnum(ListingType, native_enum=False, length=50), nullable=False)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    price = Column(Integer, nullable=False)  # Цена в монетах
    
    # Дополнительные поля в зависимости от типа
    # Для LLM_TOKEN
    token_amount = Column(Integer, nullable=True)  # Количество токенов
    llm_provider = Column(String, nullable=True)  # Провайдер LLM (OpenAI, Anthropic, etc.)
    
    # Для SERVER_RENTAL
    server_specs = Column(String, nullable=True)  # JSON с характеристиками сервера
    rental_hours = Column(Integer, nullable=True)  # Количество часов аренды
    
    # Для HACKATHON_INVITATION
    hackathon_id = Column(Integer, ForeignKey("hackathons.id"), nullable=True)
    required_grade = Column(String, nullable=True)  # Требуемый грейд (junior, middle, senior)
    required_role = Column(String, nullable=True)  # Требуемая роль (frontend, backend, etc.)
    
    status = Column(SQLEnum(ListingStatus, native_enum=False, length=50), default=ListingStatus.ACTIVE, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    # Relationships
    seller = relationship("User", back_populates="marketplace_listings", foreign_keys=[seller_id])
    purchases = relationship("MarketplacePurchase", back_populates="listing")


class MarketplacePurchase(Base):
    __tablename__ = "marketplace_purchases"

    id = Column(Integer, primary_key=True, index=True)
    listing_id = Column(Integer, ForeignKey("marketplace_listings.id"), nullable=False, index=True)
    buyer_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    amount_paid = Column(Integer, nullable=False)  # Сумма оплаты в монетах
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    # Relationships
    listing = relationship("MarketplaceListing", back_populates="purchases")
    buyer = relationship("User", back_populates="marketplace_purchases", foreign_keys=[buyer_id])


class PaymentMethod(str, enum.Enum):
    CRYPTO = "crypto"  # Криптовалюта
    TELEGRAM_STARS = "telegram_stars"  # Telegram Stars


class CoinTransaction(Base):
    """Транзакции пополнения монет"""
    __tablename__ = "coin_transactions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    amount = Column(Integer, nullable=False)  # Количество монет
    payment_method = Column(SQLEnum(PaymentMethod, native_enum=False, length=50), nullable=False)
    payment_id = Column(String, nullable=True)  # ID платежа в платежной системе
    status = Column(String, default="pending", nullable=False)  # pending, completed, failed
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    # Relationships
    user = relationship("User", foreign_keys=[user_id], overlaps="coin_transactions")

