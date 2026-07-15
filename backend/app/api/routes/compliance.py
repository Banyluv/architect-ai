from fastapi import APIRouter

from app.models.schemas import ComplianceQuery, ComplianceAnswer
from app.services import rag_service

router = APIRouter(prefix="/compliance", tags=["compliance"])


@router.post("/ask", response_model=ComplianceAnswer)
async def ask_compliance(payload: ComplianceQuery):
    return await rag_service.answer_compliance_question(
        jurisdiction=payload.jurisdiction, question=payload.question
    )
