from fastapi import APIRouter

from app.models.schemas import ChatRequest, ChatResponse
from app.services import llm_service

router = APIRouter(prefix="/chat", tags=["chat"])


@router.post("", response_model=ChatResponse)
async def chat(payload: ChatRequest):
    """
    Single entry point for the assistant. Internally routes to RAG,
    file analysis, rendering, or generative massing based on intent.
    """
    return await llm_service.handle_chat(payload)
