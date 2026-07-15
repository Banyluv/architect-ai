"""
LLM orchestration layer.

This is the "brain" that decides, for every incoming chat message, whether to:
  - answer directly (general architectural knowledge / conversation)
  - call the RAG service (grounded building-code / zoning answers)
  - call the render service (kick off a visualization job)
  - call the massing service (generative floor plan / massing suggestion)

Keeping this routing explicit (rather than letting one model silently
"decide everything") makes it auditable — important for a domain where
wrong answers (code compliance, structural) carry real liability.
"""
from app.core.config import settings
from app.models.schemas import ChatRequest, ChatResponse
from app.services import rag_service, ai_service


def classify_intent(message: str) -> str:
    """
    Lightweight intent router. In production this could itself be an LLM
    call with structured output, or a small fine-tuned classifier for
    latency/cost reasons. Kept simple here as an explicit, editable rule set.
    """
    lowered = message.lower()
    if any(k in lowered for k in ["code", "zoning", "setback", "permit", "compliant", "compliance"]):
        return "code_compliance"
    if any(k in lowered for k in ["render", "visualize", "photoreal", "render prompt"]):
        return "render"
    if any(k in lowered for k in ["floor plan", "layout", "massing", "generate a plan"]):
        return "massing"
    if any(k in lowered for k in ["cost", "budget", "estimate", "boq"]):
        return "cost_estimate"
    if any(k in lowered for k in ["read this plan", "what's in this drawing", "analyze this dwg", "analyze plan"]):
        return "plan_reading"
    return "general"


async def handle_chat(request: ChatRequest) -> ChatResponse:
    intent = request.intent_hint or classify_intent(request.message)

    if intent == "code_compliance":
        # Ground the answer in retrieved code/zoning text rather than
        # letting the model free-generate — see rag_service for details.
        result = await rag_service.answer_compliance_question(
            jurisdiction="unspecified",  # populated from project.jurisdiction in real call site
            question=request.message,
        )
        return ChatResponse(reply=result.answer, citations=result.sources, tool_used="rag_compliance")

    if intent == "render":
        # Generate a detailed rendering prompt
        reply = await ai_service.generate_render_prompt(
            description=request.message,
        )
        return ChatResponse(reply=reply, tool_used="render")

    if intent == "massing":
        # Generate massing study options
        reply = await ai_service.generate_massing_study(
            site_description=request.message,
        )
        return ChatResponse(reply=reply, tool_used="massing")

    if intent == "cost_estimate":
        # Generate cost estimate
        reply = await ai_service.estimate_cost(
            project_description=request.message,
        )
        return ChatResponse(reply=reply, tool_used="cost_estimate")

    if intent == "plan_reading":
        # Analyze architectural plan description
        reply = await ai_service.analyze_plan(
            plan_description=request.message,
        )
        return ChatResponse(reply=reply, tool_used="plan_reading")

    # General conversational fallback — use AI service with multi-model support
    reply = await ai_service.chat(
        message=request.message,
        intent="general",
    )
    return ChatResponse(reply=reply, tool_used="general")