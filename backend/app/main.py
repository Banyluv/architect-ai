from contextlib import asynccontextmanager

import bcrypt
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.api.routes import auth, projects, chat, compliance, files, ai_tools, admin
from app.db.session import engine, Base, AsyncSessionLocal
from app.db import models  # noqa: F401 - register models for table creation


async def seed_admin():
    """Create default admin user if it doesn't exist."""
    from sqlalchemy import select
    from app.db.models import User, Organization, AccountType

    async with AsyncSessionLocal() as db:
        result = await db.execute(select(User).where(User.email == "admin@architect.ai"))
        existing = result.scalar_one_or_none()
        if existing:
            # Ensure role is admin
            existing.role = "admin"
            await db.commit()
            return

        org = Organization(
            name="Architect AI Admin",
            account_type=AccountType.company,
            seats=99,
        )
        db.add(org)
        await db.flush()

        admin = User(
            email="admin@architect.ai",
            hashed_password=bcrypt.hashpw("Admin123!".encode("utf-8"), bcrypt.gensalt()).decode("utf-8"),
            full_name="Admin User",
            role="admin",
            organization_id=org.id,
        )
        db.add(admin)
        await db.commit()
        print("[seed] Admin user created: admin@architect.ai / Admin123!")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Create all tables and seed data on startup."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    await seed_admin()
    yield
    await engine.dispose()


app = FastAPI(title=settings.APP_NAME, lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # restrict in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix=settings.API_V1_PREFIX)
app.include_router(projects.router, prefix=settings.API_V1_PREFIX)
app.include_router(chat.router, prefix=settings.API_V1_PREFIX)
app.include_router(compliance.router, prefix=settings.API_V1_PREFIX)
app.include_router(files.router, prefix=settings.API_V1_PREFIX)
app.include_router(ai_tools.router, prefix=settings.API_V1_PREFIX)
app.include_router(admin.router, prefix=settings.API_V1_PREFIX)


@app.get("/health")
async def health():
    return {"status": "ok", "app": settings.APP_NAME}