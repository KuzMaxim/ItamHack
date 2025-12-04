from typing import Optional
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession
from core.database import get_db
from core.security import verify_token
from repositories.user_repository import UserRepository
from models.user import User

security = HTTPBearer()


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db)
) -> User:
    import logging
    logger = logging.getLogger(__name__)
    
    token = credentials.credentials
    logger.debug(f"Received token: {token[:20] if token else 'None'}...")
    
    payload = verify_token(token, "access")
    if not payload:
        logger.warning("Token verification failed")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
        )
    
    user_id_raw = payload.get("sub")
    if user_id_raw is None:
        logger.warning("No 'sub' in token payload")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
        )
    
    # Преобразуем user_id в int (может быть строкой в токене)
    try:
        user_id = int(user_id_raw)
        logger.debug(f"Extracted user_id: {user_id}")
    except (ValueError, TypeError) as e:
        logger.error(f"Failed to convert user_id to int: {user_id_raw}, error: {e}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
        )
    
    user_repo = UserRepository(db)
    user = await user_repo.get_by_id(user_id)
    if user is None:
        logger.warning(f"User not found with id: {user_id}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
        )
    
    logger.debug(f"User authenticated: {user.id}, {user.username}")
    return user


async def get_current_organizer(
    current_user: User = Depends(get_current_user)
) -> User:
    if current_user.role != "organizer":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions",
        )
    return current_user


async def get_current_admin(
    current_user: User = Depends(get_current_user)
) -> User:
    """Проверяет, является ли пользователь админом (по username из ADMIN_USERNAMES)"""
    from core.config import settings
    
    if not current_user.username:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions",
        )
    
    admin_usernames = [u.lower() for u in settings.admin_usernames_list]
    if current_user.username.lower() not in admin_usernames:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required",
        )
    
    return current_user

