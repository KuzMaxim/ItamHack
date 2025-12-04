from sqlalchemy import Column, Integer, String, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from core.database import Base


class ParticipantProfile(Base):
    __tablename__ = "participant_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    hackathon_id = Column(Integer, ForeignKey("hackathons.id"), nullable=False)
    bio = Column(String, nullable=True)
    desired_role = Column(String, nullable=True)
    experience_level = Column(String, nullable=True)
    is_visible = Column(Boolean, default=True, nullable=False)

    # Relationships
    user = relationship("User", back_populates="participant_profiles")
    hackathon = relationship("Hackathon", back_populates="participant_profiles")
    skills = relationship(
        "Skill",
        secondary="participant_profile_skills",
        back_populates="participant_profiles"
    )

