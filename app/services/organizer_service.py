from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_
from repositories.participant_profile_repository import ParticipantProfileRepository
from repositories.team_repository import TeamRepository
from repositories.team_member_repository import TeamMemberRepository
from repositories.user_repository import UserRepository
from repositories.hackathon_repository import HackathonRepository
from schemas.organizer import AssignUserRequest, StatsSummaryResponse, SkillsStatsResponse
from schemas.participant_profile import ParticipantProfileResponse
from schemas.team import TeamResponse
from models.team_member import TeamMember
from models.team import Team
from models.skill import Skill
from fastapi import HTTPException, status
import csv
from io import StringIO


class OrganizerService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.profile_repo = ParticipantProfileRepository(db)
        self.team_repo = TeamRepository(db)
        self.member_repo = TeamMemberRepository(db)
        self.user_repo = UserRepository(db)
        self.hackathon_repo = HackathonRepository(db)

    async def get_all_participants(
        self, hackathon_id: int, skip: int = 0, limit: int = 100
    ) -> list[ParticipantProfileResponse]:
        # Check if hackathon exists
        hackathon = await self.hackathon_repo.get_by_id(hackathon_id)
        if not hackathon:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Hackathon not found",
            )

        profiles = await self.profile_repo.search_participants(
            hackathon_id=hackathon_id,
            skip=skip,
            limit=limit,
        )
        return [ParticipantProfileResponse.model_validate(p) for p in profiles]

    async def get_all_teams(
        self, hackathon_id: int, skip: int = 0, limit: int = 100
    ) -> list[TeamResponse]:
        teams = await self.team_repo.get_by_hackathon(hackathon_id, skip=skip, limit=limit)
        return [TeamResponse.model_validate(t) for t in teams]

    async def get_unassigned_participants(
        self, hackathon_id: int
    ) -> list[ParticipantProfileResponse]:
        profiles = await self.profile_repo.search_participants(
            hackathon_id=hackathon_id,
            free_only=True,
        )
        return [ParticipantProfileResponse.model_validate(p) for p in profiles]

    async def assign_user_to_team(
        self, hackathon_id: int, assign_data: AssignUserRequest
    ) -> TeamResponse:
        # Check if hackathon exists
        hackathon = await self.hackathon_repo.get_by_id(hackathon_id)
        if not hackathon:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Hackathon not found",
            )

        # Check if team belongs to hackathon
        team = await self.team_repo.get_by_id(assign_data.team_id)
        if not team or team.hackathon_id != hackathon_id:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Team not found or doesn't belong to this hackathon",
            )

        # Check if user already in a team
        existing_member = await self.member_repo.get_by_user_and_hackathon(
            assign_data.user_id, hackathon_id
        )
        if existing_member:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User already in a team for this hackathon",
            )

        # Add member
        member = TeamMember(
            team_id=assign_data.team_id,
            user_id=assign_data.user_id,
            hackathon_id=hackathon_id,
            is_captain=assign_data.is_captain,
            role_in_team=assign_data.role_in_team,
        )
        await self.member_repo.create(member)

        await self.db.refresh(team)
        return TeamResponse.model_validate(team)

    async def get_stats_summary(self, hackathon_id: int) -> StatsSummaryResponse:
        # Check if hackathon exists
        hackathon = await self.hackathon_repo.get_by_id(hackathon_id)
        if not hackathon:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Hackathon not found",
            )

        # Total participants
        total_participants = len(
            await self.profile_repo.search_participants(hackathon_id=hackathon_id)
        )

        # Total teams
        teams = await self.team_repo.get_by_hackathon(hackathon_id)
        total_teams = len(teams)

        # Unassigned participants
        unassigned = await self.get_unassigned_participants(hackathon_id)
        unassigned_count = len(unassigned)

        # Average team size
        if total_teams > 0:
            from models.team_member import TeamMember
            result = await self.db.execute(
                select(func.count(TeamMember.id))
                .select_from(TeamMember)
                .join(Team, TeamMember.team_id == Team.id)
                .where(Team.hackathon_id == hackathon_id)
            )
            total_members = result.scalar() or 0
            average_size = total_members / total_teams if total_teams > 0 else 0.0
        else:
            average_size = 0.0

        return StatsSummaryResponse(
            total_participants=total_participants,
            total_teams=total_teams,
            unassigned_participants=unassigned_count,
            average_team_size=average_size,
        )

    async def get_skills_stats(self, hackathon_id: int) -> list[SkillsStatsResponse]:
        # Check if hackathon exists
        hackathon = await self.hackathon_repo.get_by_id(hackathon_id)
        if not hackathon:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Hackathon not found",
            )

        from models.participant_profile import ParticipantProfile
        from models.skill import participant_profile_skills
        result = await self.db.execute(
            select(Skill.name, func.count(ParticipantProfile.id))
            .select_from(Skill)
            .join(participant_profile_skills, Skill.id == participant_profile_skills.c.skill_id)
            .join(ParticipantProfile, participant_profile_skills.c.participant_profile_id == ParticipantProfile.id)
            .where(ParticipantProfile.hackathon_id == hackathon_id)
            .group_by(Skill.name)
            .order_by(func.count(ParticipantProfile.id).desc())
        )
        stats = result.all()

        return [
            SkillsStatsResponse(skill_name=name, count=count) for name, count in stats
        ]

    async def export_teams_csv(self, hackathon_id: int) -> str:
        # Check if hackathon exists
        hackathon = await self.hackathon_repo.get_by_id(hackathon_id)
        if not hackathon:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Hackathon not found",
            )

        teams = await self.team_repo.get_by_hackathon(hackathon_id)

        output = StringIO()
        writer = csv.writer(output)
        writer.writerow([
            "Team ID", "Team Name", "Member ID", "Username", "First Name", "Last Name",
            "Is Captain", "Role in Team"
        ])

        for team in teams:
            for member in team.members:
                user = member.user
                writer.writerow([
                    team.id,
                    team.name,
                    user.id if user else "",
                    user.username if user else "",
                    user.first_name if user else "",
                    user.last_name if user else "",
                    member.is_captain,
                    member.role_in_team or "",
                ])

        return output.getvalue()

