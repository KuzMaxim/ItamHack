from sqlalchemy import Column, Integer, String, DateTime, Boolean
from sqlalchemy.sql import func
from core.database import Base


class VerificationCode(Base):
    __tablename__ = "verification_codes"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, nullable=False, index=True)
    code = Column(String, nullable=False, index=True)  # Код для отправки боту
    bot_code = Column(String, nullable=True, index=True)  # Код, который бот возвращает для ввода на сайте
    is_used = Column(Boolean, default=False, nullable=False)
    expires_at = Column(DateTime(timezone=True), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

