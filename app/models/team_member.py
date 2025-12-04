from sqlalchemy import Column, Integer, ForeignKey, Boolean, String, UniqueConstraint
from sqlalchemy.orm import relationship
from core.database import Base


class TeamMember(Base):
    __tablename__ = "team_members"

    id = Column(Integer, primary_key=True, index=True)
    team_id = Column(Integer, ForeignKey("teams.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    hackathon_id = Column(Integer, ForeignKey("hackathons.id"), nullable=False)  # Denormalized for unique constraint
    is_captain = Column(Boolean, default=False, nullable=False)
    role_in_team = Column(String, nullable=True)

    # Unique constraint: один пользователь может быть только в одной команде на хакатоне
    __table_args__ = (
        UniqueConstraint('hackathon_id', 'user_id', name='uq_hackathon_user'),
    )

    # Relationships
    team = relationship("Team", back_populates="members")
    user = relationship("User", back_populates="team_memberships")

