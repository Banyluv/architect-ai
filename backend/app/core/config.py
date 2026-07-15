"""
Central application configuration.
All values are overridable via environment variables / .env file.
"""
import os
from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=os.path.join(os.path.dirname(__file__), "..", "..", ".env"),
        extra="ignore",
    )

    # --- App ---
    APP_NAME: str = "Architect AI"
    ENVIRONMENT: str = "development"
    API_V1_PREFIX: str = "/api/v1"

    # --- Security ---
    SECRET_KEY: str = "change-me-in-production"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24

    # --- Database ---
    DATABASE_URL: str = "sqlite+aiosqlite:///./architect_ai.db"

    # --- Redis / task queue ---
    REDIS_URL: str = "redis://redis:6379/0"

    # --- LLM providers ---
    ANTHROPIC_API_KEY: str = ""
    ANTHROPIC_MODEL: str = "claude-sonnet-4-20250514"
    OPENAI_API_KEY: str = ""
    OPENAI_MODEL: str = "gpt-4o"
    OLLAMA_BASE_URL: str = "http://localhost:11434"

    # --- Vector store (for RAG: building codes, zoning, precedent designs) ---
    VECTOR_DB_URL: str = "sqlite+aiosqlite:///./architect_ai.db"

    # --- Object storage (drawings, renders, uploads) ---
    S3_BUCKET: str = "architect-ai-files"
    S3_ENDPOINT_URL: str = ""
    S3_ACCESS_KEY: str = ""
    S3_SECRET_KEY: str = ""

    # --- Feature flags ---
    ENABLE_RENDER_PIPELINE: bool = True
    ENABLE_GENERATIVE_MASSING: bool = True


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()