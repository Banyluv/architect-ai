from datetime import datetime, timedelta

import bcrypt
from fastapi import APIRouter, Depends, HTTPException, status
from jose import jwt
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.db.models import Organization, User, AccountType
from app.db.session import get_db
from app.models.schemas import UserCreate, UserOut, Token, LoginRequest
from uuid import UUID

router = APIRouter(prefix="/auth", tags=["auth"])


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode("utf-8"), hashed.encode("utf-8"))


def create_access_token(subject: str) -> str:
    expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    return jwt.encode({"sub": subject, "exp": expire}, settings.SECRET_KEY, algorithm="HS256")


@router.post("/signup", response_model=Token, status_code=status.HTTP_201_CREATED)
async def signup(payload: UserCreate, db: AsyncSession = Depends(get_db)):
    existing = await db.execute(select(User).where(User.email == payload.email))
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=409, detail="Email already registered")

    org = Organization(
        name=payload.organization_name or f"{payload.full_name or payload.email}'s workspace",
        account_type=AccountType(payload.account_type),
        seats=1 if payload.account_type == "individual" else 5,
    )
    db.add(org)
    await db.flush()

    user = User(
        email=payload.email,
        hashed_password=hash_password(payload.password),
        full_name=payload.full_name,
        role="owner",
        organization_id=org.id,
    )
    db.add(user)
    await db.commit()

    user_out = UserOut(id=UUID(user.id), email=user.email, full_name=user.full_name, role=user.role)
    return Token(access_token=create_access_token(str(user.id)), user=user_out)


@router.post("/login", response_model=Token)
async def login(payload: LoginRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.email == payload.email))
    user = result.scalar_one_or_none()
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    user_out = UserOut(id=UUID(user.id), email=user.email, full_name=user.full_name, role=user.role)
    return Token(access_token=create_access_token(str(user.id)), user=user_out)
