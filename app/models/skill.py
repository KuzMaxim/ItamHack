from sqlalchemy import Column, Integer, String, Table, ForeignKey
from sqlalchemy.orm import relationship
from core.database import Base

# Association table for many-to-many relationship
participant_profile_skills = Table(
    "participant_profile_skills",
    Base.metadata,
    Column("participant_profile_id", Integer, ForeignKey("participant_profiles.id"), primary_key=True),
    Column("skill_id", Integer, ForeignKey("skills.id"), primary_key=True),
)


class Skill(Base):
    __tablename__ = "skills"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, nullable=False, index=True)

    # Relationships
    participant_profiles = relationship(
        "ParticipantProfile",
        secondary=participant_profile_skills,
        back_populates="skills"
    )

