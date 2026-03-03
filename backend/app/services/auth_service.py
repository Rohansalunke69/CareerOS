"""
CareerOS — Auth Service
Handles registration, login, token refresh.
"""
from __future__ import annotations

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import BadRequestException, DuplicateException, NotFoundException
from app.core.security import create_access_token, create_refresh_token, decode_token, hash_password, verify_password
from app.models.user import UserRole
from app.repositories.user_repo import UserRepository
from app.schemas.auth import LoginRequest, RegisterRequest, TokenResponse, UserPublic


class AuthService:
    def __init__(self, db: AsyncSession):
        self.repo = UserRepository(db)

    async def register(self, data: RegisterRequest) -> TokenResponse:
        existing = await self.repo.get_by_email(data.email)
        if existing:
            raise DuplicateException("User with this email")

        role = UserRole(data.role) if data.role in [r.value for r in UserRole] else UserRole.USER

        user = await self.repo.create(
            email=data.email,
            hashed_password=hash_password(data.password),
            full_name=data.full_name,
            role=role,
        )

        return self._build_tokens(user)

    async def login(self, data: LoginRequest) -> TokenResponse:
        user = await self.repo.get_by_email(data.email)
        if not user:
            raise BadRequestException("Invalid email or password")

        if not verify_password(data.password, user.hashed_password):
            raise BadRequestException("Invalid email or password")

        if not user.is_active:
            raise BadRequestException("Account deactivated")

        return self._build_tokens(user)

    async def refresh(self, refresh_token: str) -> TokenResponse:
        try:
            payload = decode_token(refresh_token)
            if payload.get("type") != "refresh":
                raise BadRequestException("Invalid refresh token")
            user_id = int(payload["sub"])
        except Exception:
            raise BadRequestException("Invalid or expired refresh token")

        user = await self.repo.get_by_id(user_id)
        if not user or not user.is_active:
            raise NotFoundException("User")

        return self._build_tokens(user)

    @staticmethod
    def _build_tokens(user) -> TokenResponse:
        access = create_access_token(
            subject=user.id,
            extra_claims={"role": user.role.value, "name": user.full_name},
        )
        refresh = create_refresh_token(subject=user.id)

        return TokenResponse(
            access_token=access,
            refresh_token=refresh,
            user=UserPublic.model_validate(user),
        )
