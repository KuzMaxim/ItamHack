from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    # App
    APP_NAME: str = "HackITAM API"
    DEBUG: bool = False
    
    # Database
    DATABASE_URL: str = "postgresql+asyncpg://postgres:postgres@postgres:5432/hackitam"
    
    # JWT
    SECRET_KEY: str = "your-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 365  # 1 год
    
    # Telegram
    TELEGRAM_BOT_TOKEN: str = ""  # Обязательно для работы аутентификации и бота
    TELEGRAM_WEBHOOK_URL: Optional[str] = None  # URL для webhook (если используется вместо polling)
    MINI_APP_URL: str = "https://your-mini-app.com"  # URL вашего Telegram Mini App фронтенда
    
    # Redis (optional)
    REDIS_URL: Optional[str] = None
    
    # Admin usernames (без @, через запятую)
    ADMIN_USERNAMES: str = ""
    # Для обратной совместимости с ADMINS
    ADMINS: str = ""
    
    @property
    def admin_usernames_list(self) -> list[str]:
        """Возвращает список админских ников"""
        admins_str = self.ADMIN_USERNAMES or self.ADMINS
        if not admins_str:
            return []
        return [username.strip().lstrip('@') for username in admins_str.split(',') if username.strip()]
    
    class Config:
        env_file = ".env"
        case_sensitive = True
        extra = "ignore"  # Игнорировать дополнительные поля из .env


settings = Settings()

