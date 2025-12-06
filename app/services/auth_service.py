from sqlalchemy.ext.asyncio import AsyncSession
from datetime import timedelta
from core.telegram_auth import verify_telegram_init_data
from core.security import create_access_token, create_refresh_token, verify_token
from core.config import settings
from repositories.user_repository import UserRepository
from repositories.verification_code_repository import VerificationCodeRepository
from schemas.auth import TokenResponse, RefreshTokenRequest, GenerateCodeRequest, VerifyCodeRequest
from schemas.user import UserResponse
from fastapi import HTTPException, status
from datetime import timezone


class AuthService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.user_repo = UserRepository(db)
        self.code_repo = VerificationCodeRepository(db)

    async def verify_telegram(self, init_data: str) -> TokenResponse:
        user_data = verify_telegram_init_data(init_data)
        if not user_data:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid Telegram initData signature",
            )

        user = await self.user_repo.create_or_update_from_telegram(
            telegram_id=user_data["id"],
            username=user_data.get("username"),
            first_name=user_data.get("first_name"),
            last_name=user_data.get("last_name"),
        )

        access_token = create_access_token(data={"sub": user.id})
        refresh_token = create_refresh_token(data={"sub": user.id})

        return TokenResponse(
            access_token=access_token,
            refresh_token=refresh_token,
            user=UserResponse.model_validate(user),
        )

    async def refresh_token(self, refresh_token: str) -> TokenResponse:
        payload = verify_token(refresh_token, "refresh")
        if not payload:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid refresh token",
            )

        user_id_raw = payload.get("sub")
        if user_id_raw is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid refresh token",
            )
        
        # Преобразуем user_id в int (может быть строкой в токене)
        try:
            user_id = int(user_id_raw)
        except (ValueError, TypeError):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid refresh token",
            )
        
        user = await self.user_repo.get_by_id(user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="User not found",
            )

        access_token = create_access_token(data={"sub": user.id})
        new_refresh_token = create_refresh_token(data={"sub": user.id})

        return TokenResponse(
            access_token=access_token,
            refresh_token=new_refresh_token,
            user=UserResponse.model_validate(user),
        )

    async def generate_verification_code(self, username: str) -> str:
        """Генерирует код верификации для username. Создает пользователя, если его нет."""
        # Убираем @ если есть
        username = username.lstrip('@')
        
        # Проверяем, существует ли пользователь с таким username
        user = await self.user_repo.get_by_username(username)
        if not user:
            # Создаем нового пользователя только с username
            user = await self.user_repo.create_by_username(username)
        
        # Создаем код
        verification_code = await self.code_repo.create_code(username, expires_minutes=10)
        return verification_code.code

    async def verify_code_and_get_tokens(self, username: str, bot_code: str) -> TokenResponse:
        """Проверяет bot_code (код, который пользователь вводит на сайте) и выдает токены."""
        username = username.lstrip('@')
        
        # Получаем пользователя
        user = await self.user_repo.get_by_username(username)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found",
            )
        
        # Проверяем, что telegram_id установлен (значит бот подтвердил код)
        if not user.telegram_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Please send the code to @ZZZ_Goida_bot first to complete verification.",
            )
        
        # Проверяем bot_code
        is_valid = await self.code_repo.verify_bot_code(username, bot_code)
        if not is_valid:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired verification code. Please check the code from the bot.",
            )
        
        # Проверяем, является ли пользователь админом
        if username.lower() in [u.lower() for u in settings.admin_usernames_list]:
            # Устанавливаем роль организатора для админов
            if user.role != "organizer":
                user.role = "organizer"
                await self.db.commit()
                await self.db.refresh(user)
        
        # Создаем токены (refresh на год)
        # Важно: user.id должен быть int, но JWT может сериализовать его как строку
        access_token = create_access_token(data={"sub": str(user.id)})
        refresh_token = create_refresh_token(data={"sub": str(user.id)})
        
        import logging
        logger = logging.getLogger(__name__)
        logger.info(f"Generated tokens for user {user.id} (username: {user.username}, role: {user.role})")
        logger.debug(f"Access token length: {len(access_token)}, first 30 chars: {access_token[:30]}...")
        
        response = TokenResponse(
            access_token=access_token,
            refresh_token=refresh_token,
            user=UserResponse.model_validate(user),
        )
        
        logger.info(f"Returning TokenResponse with access_token length: {len(response.access_token)}")
        return response

    async def check_and_get_tokens(self, username: str) -> TokenResponse:
        """Проверяет, подтвержден ли код ботом, и выдает токены если да."""
        username = username.lstrip('@')
        
        user = await self.user_repo.get_by_username(username)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found",
            )
        
        # Проверяем, что есть недавно использованный код (значит бот подтвердил)
        # get_used_code уже проверяет, что код был создан недавно и использован ботом
        verification_code = await self.code_repo.get_used_code(username)
        if not verification_code:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Code not verified yet. Please send the code to @ZZZ_Goida_bot first.",
            )
        
        # Дополнительная проверка: убеждаемся, что telegram_id установлен (значит бот подтвердил код)
        if not user.telegram_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Please send the code to @ZZZ_Goida_bot first.",
            )
        
        # Проверяем, что токены еще не выдавались для этого кода
        # get_used_code уже фильтрует по bot_code IS NULL, так что эта проверка не нужна
        # Но оставим для безопасности
        if verification_code.bot_code is not None and verification_code.bot_code != "":
            # Токены уже выдавались для этого кода
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Tokens already issued for this code. Please generate a new code.",
            )
        
        if username.lower() in [u.lower() for u in settings.admin_usernames_list]:
            if user.role != "organizer":
                user.role = "organizer"
                await self.db.commit()
                await self.db.refresh(user)
        
        access_token = create_access_token(data={"sub": str(user.id)})
        refresh_token_str = create_refresh_token(data={"sub": str(user.id)})
        
        # Помечаем код как использованный для выдачи токенов (используем bot_code как флаг)
        verification_code.bot_code = "TOKENS_ISSUED"
        await self.db.commit()
        
        import logging
        logger = logging.getLogger(__name__)
        logger.info(f"Generated tokens for user {user.id} via check_and_get_tokens")
        
        return TokenResponse(
            access_token=access_token,
            refresh_token=refresh_token_str,
            user=UserResponse.model_validate(user),
        )

