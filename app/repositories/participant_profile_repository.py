from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, or_
from sqlalchemy.orm import selectinload
from repositories.base_repository import BaseRepository
from models.participant_profile import ParticipantProfile
from models.skill import Skill


class ParticipantProfileRepository(BaseRepository[ParticipantProfile]):
    def __init__(self, session: AsyncSession):
        super().__init__(session, ParticipantProfile)

    async def get_by_user_and_hackathon(
        self, user_id: int, hackathon_id: int
    ) -> Optional[ParticipantProfile]:
        result = await self.session.execute(
            select(ParticipantProfile)
            .options(selectinload(ParticipantProfile.skills))
            .where(
                and_(
                    ParticipantProfile.user_id == user_id,
                    ParticipantProfile.hackathon_id == hackathon_id,
                )
            )
        )
        return result.scalar_one_or_none()

    async def search_participants(
        self,
        hackathon_id: int,
        skills: Optional[List[str]] = None,
        role: Optional[str] = None,
        free_only: bool = False,
        search: Optional[str] = None,
        skip: int = 0,
        limit: int = 100,
    ) -> List[ParticipantProfile]:
        query = select(ParticipantProfile).where(
            and_(
                ParticipantProfile.hackathon_id == hackathon_id,
                ParticipantProfile.is_visible == True,
            )
        )

        if skills:
            query = query.join(ParticipantProfile.skills).where(Skill.name.in_(skills))

        if role:
            query = query.where(ParticipantProfile.desired_role == role)

        if search:
            query = query.where(
                or_(
                    ParticipantProfile.bio.ilike(f"%{search}%"),
                    ParticipantProfile.desired_role.ilike(f"%{search}%"),
                )
            )

        if free_only:
            # Users not in any team for this hackathon
            from models.team_member import TeamMember
            from models.team import Team
            subquery = (
                select(TeamMember.user_id)
                .join(Team)
                .where(Team.hackathon_id == hackathon_id)
            )
            query = query.where(~ParticipantProfile.user_id.in_(subquery))

        query = query.options(selectinload(ParticipantProfile.skills))
        query = query.offset(skip).limit(limit)

        result = await self.session.execute(query)
        return result.scalars().unique().all()

