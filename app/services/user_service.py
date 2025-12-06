from sqlalchemy.ext.asyncio import AsyncSession
from repositories.user_repository import UserRepository
from models.user import User
from fastapi import HTTPException, status
import random
import string


class UserService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.user_repo = UserRepository(db)

    async def block_user(self, user_id: int) -> None:
        """Заблокировать пользователя"""
        user = await self.user_repo.get_by_id(user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found",
            )
        user.is_blocked = 1
        await self.db.commit()
        await self.db.refresh(user)

    async def unblock_user(self, user_id: int) -> None:
        """Разблокировать пользователя"""
        user = await self.user_repo.get_by_id(user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found",
            )
        user.is_blocked = 0
        await self.db.commit()
        await self.db.refresh(user)

    async def create_fake_users(self, count: int = 10) -> list[User]:
        """Создать фальшивых пользователей"""
        fake_names = [
            "Иван", "Петр", "Александр", "Дмитрий", "Андрей",
            "Сергей", "Алексей", "Максим", "Владимир", "Николай",
            "Анна", "Мария", "Елена", "Ольга", "Татьяна",
            "Наталья", "Ирина", "Светлана", "Екатерина", "Юлия"
        ]
        
        fake_last_names = [
            "Иванов", "Петров", "Сидоров", "Смирнов", "Кузнецов",
            "Попов", "Соколов", "Лебедев", "Козлов", "Новиков",
            "Морозов", "Петрова", "Волкова", "Соловьева", "Васильева"
        ]

        users = []
        for i in range(count):
            first_name = random.choice(fake_names)
            last_name = random.choice(fake_last_names)
            username = f"fake_user_{i+1}_{''.join(random.choices(string.ascii_lowercase + string.digits, k=6))}"
            
            user = User(
                telegram_id=None,
                username=username,
                first_name=first_name,
                last_name=last_name,
                coins=10,
                is_blocked=0,
            )
            created = await self.user_repo.create(user)
            users.append(created)
        
        await self.db.commit()
        return users
