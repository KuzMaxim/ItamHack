from sqlalchemy.ext.asyncio import AsyncSession
from repositories.team_repository import TeamRepository
from repositories.team_member_repository import TeamMemberRepository
from repositories.hackathon_repository import HackathonRepository
from schemas.team import TeamCreate, TeamUpdate, TeamResponse
from models.team import Team
from models.team_member import TeamMember
from fastapi import HTTPException, status


class TeamService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.team_repo = TeamRepository(db)
        self.member_repo = TeamMemberRepository(db)
        self.hackathon_repo = HackathonRepository(db)

    async def get_teams(self, hackathon_id: int, skip: int = 0, limit: int = 100) -> list[TeamResponse]:
        teams = await self.team_repo.get_by_hackathon(hackathon_id, skip=skip, limit=limit)
        return [TeamResponse.model_validate(t) for t in teams]

    async def get_team(self, team_id: int) -> TeamResponse:
        team = await self.team_repo.get_by_id_with_members(team_id)
        if not team:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Team not found",
            )
        return TeamResponse.model_validate(team)

    async def create_team(
        self, hackathon_id: int, team_data: TeamCreate, creator_id: int
    ) -> TeamResponse:
        # Check if hackathon exists
        hackathon = await self.hackathon_repo.get_by_id(hackathon_id)
        if not hackathon:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Hackathon not found",
            )

        # Check if user already in a team
        existing_member = await self.member_repo.get_by_user_and_hackathon(creator_id, hackathon_id)
        if existing_member:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User already in a team for this hackathon",
            )

        team = Team(**team_data.dict(), hackathon_id=hackathon_id, created_by=creator_id)
        created_team = await self.team_repo.create(team)

        # Add creator as captain
        member = TeamMember(
            team_id=created_team.id,
            user_id=creator_id,
            hackathon_id=hackathon_id,
            is_captain=True,
        )
        await self.member_repo.create(member)

        await self.db.refresh(created_team)
        return TeamResponse.model_validate(created_team)

    async def update_team(
        self, team_id: int, update_data: TeamUpdate, user_id: int
    ) -> TeamResponse:
        team = await self.team_repo.get_by_id(team_id)
        if not team:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Team not found",
            )

        # Check if user is captain
        is_captain = await self.member_repo.is_captain(user_id, team_id)
        if not is_captain:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only team captain can update team",
            )

        update_dict = update_data.dict(exclude_unset=True)
        updated = await self.team_repo.update(team_id, **update_dict)
        return TeamResponse.model_validate(updated)

    async def get_user_team(self, hackathon_id: int, user_id: int) -> TeamResponse | None:
        team = await self.team_repo.get_user_team_in_hackathon(user_id, hackathon_id)
        if not team:
            return None
        return TeamResponse.model_validate(team)

    async def delete_team(self, team_id: int) -> None:
        """Удаляет команду (только для админов)"""
        team = await self.team_repo.get_by_id(team_id)
        if not team:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Team not found",
            )
        await self.team_repo.delete(team_id)

