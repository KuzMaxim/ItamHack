from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from repositories.base_repository import BaseRepository
from models.user import User


class UserRepository(BaseRepository[User]):
    def __init__(self, session: AsyncSession):
        super().__init__(session, User)

    async def get_by_telegram_id(self, telegram_id: int) -> Optional[User]:
        result = await self.session.execute(
            select(User).where(User.telegram_id == telegram_id)
        )
        return result.scalar_one_or_none()

    async def get_by_username(self, username: str) -> Optional[User]:
        result = await self.session.execute(
            select(User).where(User.username == username)
        )
        return result.scalar_one_or_none()

    async def create_or_update_from_telegram(
        self,
        telegram_id: int,
        username: Optional[str] = None,
        first_name: Optional[str] = None,
        last_name: Optional[str] = None,
    ) -> User:
        user = await self.get_by_telegram_id(telegram_id)
        if user:
            # Update existing user
            if username is not None:
                user.username = username
            if first_name is not None:
                user.first_name = first_name
            if last_name is not None:
                user.last_name = last_name
            await self.session.commit()
            await self.session.refresh(user)
            return user
        else:
            # Create new user with 10 coins
            user = User(
                telegram_id=telegram_id,
                username=username,
                first_name=first_name,
                last_name=last_name,
                coins=10,  # Начальный баланс
            )
            return await self.create(user)

    async def create_by_username(
        self,
        username: str,
        first_name: Optional[str] = None,
        last_name: Optional[str] = None,
    ) -> User:
        """Создает пользователя только по username (без telegram_id)"""
        user = User(
            telegram_id=None,
            username=username,
            first_name=first_name or username,
            last_name=last_name,
            coins=10,  # Начальный баланс
        )
        return await self.create(user)

    async def update_telegram_id(self, user_id: int, telegram_id: int) -> User:
        """Обновляет telegram_id пользователя"""
        user = await self.get_by_id(user_id)
        if not user:
            raise ValueError(f"User with id {user_id} not found")
        user.telegram_id = telegram_id
        await self.session.commit()
        await self.session.refresh(user)
        return user

