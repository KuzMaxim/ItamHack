from sqlalchemy import Column, Integer, ForeignKey, Enum as SQLEnum, String, UniqueConstraint
from sqlalchemy.orm import relationship
import enum
from core.database import Base


class InvitationStatus(str, enum.Enum):
    PENDING = "pending"
    ACCEPTED = "accepted"
    REJECTED = "rejected"


class TeamInvitation(Base):
    __tablename__ = "team_invitations"

    id = Column(Integer, primary_key=True, index=True)
    team_id = Column(Integer, ForeignKey("teams.id"), nullable=False)
    invited_user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    status = Column(SQLEnum(InvitationStatus), default=InvitationStatus.PENDING, nullable=False)
    message = Column(String, nullable=True)

    # Note: Duplicate pending invitations are prevented in application logic

    # Relationships
    team = relationship("Team", back_populates="invitations")
    invited_user = relationship("User", back_populates="invitations", foreign_keys=[invited_user_id])

