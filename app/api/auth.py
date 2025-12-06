from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from core.database import get_db
from services.auth_service import AuthService
from schemas.auth import (
    TelegramVerifyRequest,
    TokenResponse,
    RefreshTokenRequest,
    GenerateCodeRequest,
    GenerateCodeResponse,
    VerifyCodeRequest,
)

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/telegram/verify", response_model=TokenResponse)
async def verify_telegram(
    request: TelegramVerifyRequest,
    db: AsyncSession = Depends(get_db),
):
    service = AuthService(db)
    return await service.verify_telegram(request.init_data)


@router.post("/refresh", response_model=TokenResponse)
async def refresh_token(
    request: RefreshTokenRequest,
    db: AsyncSession = Depends(get_db),
):
    service = AuthService(db)
    return await service.refresh_token(request.refresh_token)


@router.post("/generate-code", response_model=GenerateCodeResponse)
async def generate_code(
    request: GenerateCodeRequest,
    db: AsyncSession = Depends(get_db),
):
    service = AuthService(db)
    code = await service.generate_verification_code(request.username)
    return GenerateCodeResponse(code=code)


@router.post("/verify-code", response_model=TokenResponse)
async def verify_code(
    request: VerifyCodeRequest,
    db: AsyncSession = Depends(get_db),
):
    service = AuthService(db)
    return await service.verify_code_and_get_tokens(request.username, request.code)


@router.post("/check-status", response_model=TokenResponse)
async def check_auth_status(
    request: GenerateCodeRequest,
    db: AsyncSession = Depends(get_db),
):
    """Проверяет статус авторизации после отправки кода боту. Выдает токены если код подтвержден."""
    service = AuthService(db)
    return await service.check_and_get_tokens(request.username)


