import uuid
from datetime import datetime
from typing import Optional, Literal

from pydantic import BaseModel, EmailStr


# --- Auth ---
class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: Optional[str] = None
    account_type: Literal["individual", "company"] = "individual"
    organization_name: Optional[str] = None


class UserOut(BaseModel):
    id: uuid.UUID
    email: EmailStr
    full_name: Optional[str]
    role: str

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: Optional[UserOut] = None


# --- Projects ---
class ProjectCreate(BaseModel):
    name: str
    location: Optional[str] = None
    jurisdiction: Optional[str] = None


class ProjectOut(BaseModel):
    id: uuid.UUID
    name: str
    location: Optional[str]
    jurisdiction: Optional[str]
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


# --- Chat / orchestration ---
class ChatRequest(BaseModel):
    project_id: uuid.UUID
    message: str
    # optional hints for the orchestrator to route to a specialized tool
    intent_hint: Optional[Literal[
        "general", "code_compliance", "plan_reading", "render", "massing", "cost_estimate"
    ]] = None


class ChatResponse(BaseModel):
    reply: str
    citations: list[str] = []
    tool_used: Optional[str] = None


# --- Compliance / RAG ---
class ComplianceQuery(BaseModel):
    jurisdiction: str
    question: str


class ComplianceAnswer(BaseModel):
    answer: str
    sources: list[str]
    confidence: Literal["high", "medium", "low"]


# --- Files ---
class FileUploadOut(BaseModel):
    id: uuid.UUID
    filename: str
    file_type: str
    parsed_metadata: Optional[dict] = None
