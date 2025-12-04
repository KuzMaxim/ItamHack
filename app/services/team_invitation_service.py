from sqlalchemy.ext.asyncio import AsyncSession
from repositories.team_invitation_repository import TeamInvitationRepository
from repositories.team_repository import TeamRepository
from repositories.team_member_repository import TeamMemberRepository
from repositories.notification_repository import NotificationRepository
from schemas.team_invitation import TeamInvitationCreate, TeamInvitationResponse
from models.team_invitation import TeamInvitation, InvitationStatus
from models.notification import Notification
from fastapi import HTTPException, status


class TeamInvitationService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.invitation_repo = TeamInvitationRepository(db)
        self.team_repo = TeamRepository(db)
        self.member_repo = TeamMemberRepository(db)
        self.notification_repo = NotificationRepository(db)

    async def create_invitation(
        self, team_id: int, invitation_data: TeamInvitationCreate, captain_id: int
    ) -> TeamInvitationResponse:
        # Check if user is captain
        is_captain = await self.member_repo.is_captain(captain_id, team_id)
        if not is_captain:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only team captain can send invitations",
            )

        team = await self.team_repo.get_by_id(team_id)
        if not team:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Team not found",
            )

        # Check if user already in a team for this hackathon
        existing_member = await self.member_repo.get_by_user_and_hackathon(
            invitation_data.invited_user_id, team.hackathon_id
        )
        if existing_member:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User already in a team for this hackathon",
            )

        # Check for existing pending invitation
        existing_invitation = await self.invitation_repo.get_pending_by_team_and_user(
            team_id, invitation_data.invited_user_id
        )
        if existing_invitation:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Pending invitation already exists",
            )

        invitation = TeamInvitation(
            team_id=team_id,
            invited_user_id=invitation_data.invited_user_id,
            message=invitation_data.message,
            status=InvitationStatus.PENDING,
        )
        created = await self.invitation_repo.create(invitation)

        # Create notification
        notification = Notification(
            user_id=invitation_data.invited_user_id,
            type="team_invitation",
            payload={"team_id": team_id, "invitation_id": created.id, "team_name": team.name},
        )
        await self.notification_repo.create(notification)

        return TeamInvitationResponse.model_validate(created)

    async def get_user_invitations(self, user_id: int) -> list[TeamInvitationResponse]:
        invitations = await self.invitation_repo.get_pending_by_user(user_id)
        return [TeamInvitationResponse.model_validate(inv) for inv in invitations]

    async def accept_invitation(self, invitation_id: int, user_id: int) -> TeamInvitationResponse:
        invitation = await self.invitation_repo.get_by_id(invitation_id)
        if not invitation:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Invitation not found",
            )

        if invitation.invited_user_id != user_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not your invitation",
            )

        if invitation.status != InvitationStatus.PENDING:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invitation is not pending",
            )

        team = await self.team_repo.get_by_id(invitation.team_id)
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

        # Transaction: add member and update invitation
        member = TeamMember(
            team_id=team.id,
            user_id=user_id,
            hackathon_id=team.hackathon_id,
            is_captain=False,
        )
        await self.member_repo.create(member)

        invitation.status = InvitationStatus.ACCEPTED
        await self.db.commit()
        await self.db.refresh(invitation)

        return TeamInvitationResponse.model_validate(invitation)

    async def reject_invitation(self, invitation_id: int, user_id: int) -> TeamInvitationResponse:
        invitation = await self.invitation_repo.get_by_id(invitation_id)
        if not invitation:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Invitation not found",
            )

        if invitation.invited_user_id != user_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not your invitation",
            )

        if invitation.status != InvitationStatus.PENDING:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invitation is not pending",
            )

        invitation.status = InvitationStatus.REJECTED
        await self.db.commit()
        await self.db.refresh(invitation)

        return TeamInvitationResponse.model_validate(invitation)

