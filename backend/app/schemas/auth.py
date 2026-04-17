from pydantic import BaseModel, EmailStr
from typing import Literal, Optional

AIProvider = Literal["litellm_cmu", "openrouter"]


class SignupRequest(BaseModel):
    name: str
    email: EmailStr
    password: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict


class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    created_at: str


class ProfileUpdate(BaseModel):
    """Update user profile settings."""

    figma_token: Optional[str] = None  # Set to "" to clear
    ai_api_key: Optional[str] = None  # Set to "" to clear; requires ai_provider when setting
    ai_provider: Optional[AIProvider] = None  # set together with ai_api_key when changing provider


class ProfileResponse(BaseModel):
    """Profile with settings (sensitive values masked)."""

    id: str
    email: str
    name: str
    created_at: str
    has_figma_token: bool = False
    has_ai_key: bool = False
    ai_provider: Optional[AIProvider] = None
