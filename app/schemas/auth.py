from pydantic import BaseModel
from schemas.user import UserResponse


class TelegramVerifyRequest(BaseModel):
    init_data: str


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    user: UserResponse


class RefreshTokenRequest(BaseModel):
    refresh_token: str


class GenerateCodeRequest(BaseModel):
    username: str


class GenerateCodeResponse(BaseModel):
    code: str
    message: str = "Send this code to @ZZZ_Goida_bot"


class VerifyCodeRequest(BaseModel):
    username: str
    code: str
