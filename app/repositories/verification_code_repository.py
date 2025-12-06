from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
from datetime import datetime, timedelta
from models.verification_code import VerificationCode
import secrets


class VerificationCodeRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create_code(self, username: str, expires_minutes: int = 10) -> VerificationCode:
        """Создает новый код верификации"""
        # Генерируем 6-значный код
        code = ''.join([str(secrets.randbelow(10)) for _ in range(6)])
        
        # Помечаем старые неиспользованные коды как использованные
        from sqlalchemy import update
        await self.db.execute(
            update(VerificationCode)
            .where(
                and_(
                    VerificationCode.username == username,
                    VerificationCode.is_used == False,
                    VerificationCode.expires_at > datetime.utcnow()
                )
            )
            .values(is_used=True)
        )
        
        verification_code = VerificationCode(
            username=username,
            code=code,
            is_used=False,
            expires_at=datetime.utcnow() + timedelta(minutes=expires_minutes)
        )
        self.db.add(verification_code)
        await self.db.commit()
        await self.db.refresh(verification_code)
        return verification_code

    async def verify_code(self, username: str, code: str) -> bool:
        """Проверяет код верификации"""
        result = await self.db.execute(
            select(VerificationCode)
            .where(
                and_(
                    VerificationCode.username == username,
                    VerificationCode.code == code,
                    VerificationCode.is_used == False,
                    VerificationCode.expires_at > datetime.utcnow()
                )
            )
        )
        verification_code = result.scalar_one_or_none()
        
        if verification_code:
            verification_code.is_used = True
            await self.db.commit()
            return True
        return False

    async def get_code(self, username: str) -> VerificationCode | None:
        """Получает активный код для username"""
        result = await self.db.execute(
            select(VerificationCode)
            .where(
                and_(
                    VerificationCode.username == username,
                    VerificationCode.is_used == False,
                    VerificationCode.expires_at > datetime.utcnow()
                )
            )
            .order_by(VerificationCode.created_at.desc())
        )
        return result.scalar_one_or_none()

    async def get_used_code(self, username: str) -> VerificationCode | None:
        """Получает недавно использованный код для username (подтвержденный ботом, но токены еще не выданы)
        Код должен быть создан недавно (в течение последних 3 минут) и использован ботом"""
        now = datetime.utcnow()
        result = await self.db.execute(
            select(VerificationCode)
            .where(
                and_(
                    VerificationCode.username == username,
                    VerificationCode.is_used == True,
                    VerificationCode.bot_code.is_(None),  # Токены еще не выданы
                    VerificationCode.created_at > now - timedelta(minutes=3),  # Код создан недавно
                    VerificationCode.expires_at > now  # Код не истек
                )
            )
            .order_by(VerificationCode.created_at.desc())
            .limit(1)
        )
        return result.scalar_one_or_none()

    async def verify_code_by_bot_simple(self, username: str, code: str, telegram_id: int) -> bool:
        """Проверяет код для бота и подтверждает авторизацию (устанавливает telegram_id и помечает код как использованный)"""
        result = await self.db.execute(
            select(VerificationCode)
            .where(
                and_(
                    VerificationCode.username == username,
                    VerificationCode.code == code,
                    VerificationCode.is_used == False,
                    VerificationCode.expires_at > datetime.utcnow()
                )
            )
        )
        verification_code = result.scalar_one_or_none()
        
        if verification_code:
            # Помечаем код как использованный
            verification_code.is_used = True
            
            # Обновляем telegram_id пользователя
            from repositories.user_repository import UserRepository
            user_repo = UserRepository(self.db)
            user = await user_repo.get_by_username(username)
            if user:
                await user_repo.update_telegram_id(user.id, telegram_id)
            
            await self.db.commit()
            return True
        return False

    async def verify_bot_code(self, username: str, bot_code: str) -> bool:
        """Проверяет bot_code (код, который пользователь вводит на сайте)"""
        result = await self.db.execute(
            select(VerificationCode)
            .where(
                and_(
                    VerificationCode.username == username,
                    VerificationCode.bot_code == bot_code,
                    VerificationCode.is_used == False,
                    VerificationCode.expires_at > datetime.utcnow()
                )
            )
        )
        verification_code = result.scalar_one_or_none()
        
        if verification_code:
            # Помечаем код как использованный
            verification_code.is_used = True
            await self.db.commit()
            return True
        return False

