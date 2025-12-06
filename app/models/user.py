from sqlalchemy import Column, Integer, String, Enum as SQLEnum
from sqlalchemy.orm import relationship
import enum
from core.database import Base


class UserRole(str, enum.Enum):
    PARTICIPANT = "participant"
    ORGANIZER = "organizer"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    telegram_id = Column(Integer, unique=True, index=True, nullable=True)
    username = Column(String, nullable=True)
    first_name = Column(String, nullable=True)
    last_name = Column(String, nullable=True)
    role = Column(SQLEnum(UserRole), default=UserRole.PARTICIPANT, nullable=False)
    coins = Column(Integer, default=10, nullable=False)  # Внутренняя валюта, 10 при регистрации
    is_blocked = Column(Integer, default=0, nullable=False)  # 0 = не заблокирован, 1 = заблокирован

    # Relationships
    created_hackathons = relationship("Hackathon", back_populates="creator", foreign_keys="Hackathon.created_by")
    participant_profiles = relationship("ParticipantProfile", back_populates="user")
    team_memberships = relationship("TeamMember", back_populates="user")
    created_teams = relationship("Team", back_populates="creator", foreign_keys="Team.created_by")
    invitations = relationship("TeamInvitation", back_populates="invited_user", foreign_keys="TeamInvitation.invited_user_id")
    join_requests = relationship("JoinRequest", back_populates="user")
    notifications = relationship("Notification", back_populates="user")
    casino_bets = relationship("CasinoBet", back_populates="user")
    marketplace_purchases = relationship("MarketplacePurchase", back_populates="buyer", foreign_keys="MarketplacePurchase.buyer_id")
    marketplace_listings = relationship("MarketplaceListing", back_populates="seller", foreign_keys="MarketplaceListing.seller_id")
    coin_transactions = relationship("CoinTransaction", foreign_keys="CoinTransaction.user_id")

