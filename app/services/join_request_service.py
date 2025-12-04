from sqlalchemy.ext.asyncio import AsyncSession
from repositories.join_request_repository import JoinRequestRepository
from repositories.team_repository import TeamRepository
from repositories.team_member_repository import TeamMemberRepository
from repositories.notification_repository import NotificationRepository
from schemas.join_request import JoinRequestResponse
from models.join_request import JoinRequest, JoinRequestStatus
from models.team_member import TeamMember
from models.notification import Notification
from fastapi import HTTPException, status


class JoinRequestService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.join_request_repo = JoinRequestRepository(db)
        self.team_repo = TeamRepository(db)
        self.member_repo = TeamMemberRepository(db)
        self.notification_repo = NotificationRepository(db)

    async def create_join_request(self, team_id: int, user_id: int) -> JoinRequestResponse:
        team = await self.team_repo.get_by_id(team_id)
        if not team:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Team not found",
            )

        # Check if user already in a team
        existing_member = await self.member_repo.get_by_user_and_hackathon(
            user_id, team.hackathon_id
        )
        if existing_member:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User already in a team for this hackathon",
            )

        # Check for existing pending request
        existing_request = await self.join_request_repo.get_pending_by_team_and_user(
            team_id, user_id
        )
        if existing_request:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Pending join request already exists",
            )

        join_request = JoinRequest(
            team_id=team_id,
            user_id=user_id,
            status=JoinRequestStatus.PENDING,
        )
        created = await self.join_request_repo.create(join_request)

        # Notify team captain
        members = await self.member_repo.get_by_team(team_id)
        captain = next((m for m in members if m.is_captain), None)
        if captain:
            notification = Notification(
                user_id=captain.user_id,
                type="join_request",
                payload={"team_id": team_id, "request_id": created.id, "user_id": user_id},
            )
            await self.notification_repo.create(notification)

        return JoinRequestResponse.model_validate(created)

    async def get_team_join_requests(self, team_id: int, captain_id: int) -> list[JoinRequestResponse]:
        # Check if user is captain
        is_captain = await self.member_repo.is_captain(captain_id, team_id)
        if not is_captain:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only team captain can view join requests",
            )

        requests = await self.join_request_repo.get_pending_by_team(team_id)
        return [JoinRequestResponse.model_validate(req) for req in requests]

    async def approve_join_request(self, request_id: int, captain_id: int) -> JoinRequestResponse:
        join_request = await self.join_request_repo.get_by_id(request_id)
        if not join_request:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Join request not found",
            )

        # Check if user is captain
        is_captain = await self.member_repo.is_captain(captain_id, join_request.team_id)
        if not is_captain:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only team captain can approve requests",
            )

        if join_request.status != JoinRequestStatus.PENDING:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Request is not pending",
            )

        team = await self.team_repo.get_by_id(join_request.team_id)
        if not team:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Team not found",
            )

        # Check if user already in a team
        existing_member = await self.member_repo.get_by_user_and_hackathon(
            join_request.user_id, team.hackathon_id
        )
        if existing_member:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User already in a team for this hackathon",
            )

        # Transaction: add member and update request
        member = TeamMember(
            team_id=team.id,
            user_id=join_request.user_id,
            hackathon_id=team.hackathon_id,
            is_captain=False,
        )
        await self.member_repo.create(member)

        join_request.status = JoinRequestStatus.APPROVED
        await self.db.commit()
        await self.db.refresh(join_request)

        return JoinRequestResponse.model_validate(join_request)

    async def reject_join_request(self, request_id: int, captain_id: int) -> JoinRequestResponse:
        join_request = await self.join_request_repo.get_by_id(request_id)
        if not join_request:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Join request not found",
            )

        # Check if user is captain
        is_captain = await self.member_repo.is_captain(captain_id, join_request.team_id)
        if not is_captain:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only team captain can reject requests",
            )

        if join_request.status != JoinRequestStatus.PENDING:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Request is not pending",
            )

        join_request.status = JoinRequestStatus.REJECTED
        await self.db.commit()
        await self.db.refresh(join_request)

        return JoinRequestResponse.model_validate(join_request)

