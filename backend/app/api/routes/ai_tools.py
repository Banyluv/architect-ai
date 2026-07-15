"""AI-powered architectural tools — comprehensive endpoints."""

import os
from typing import Optional
from fastapi import APIRouter
from pydantic import BaseModel, Field

from app.core.config import settings
from app.services import ai_service

router = APIRouter(prefix="/tools", tags=["AI Tools"])


# ===========================================================================
# Request / Response Models
# ===========================================================================

class RenderPromptRequest(BaseModel):
    description: str = Field(..., description="What to render (building, space, detail)")
    style: str = Field(default="photorealistic", description="Rendering style")
    time_of_day: str = Field(default="golden hour", description="Lighting condition")
    camera_angle: str = Field(default="", description="Specific camera angle")
    output_engine: str = Field(default="midjourney", description="Target rendering engine")


class ConceptImageRequest(BaseModel):
    prompt: str = Field(..., description="Description of the architectural concept to generate")
    style: str = Field(default="architectural", description="Style: architectural, photorealistic, sketch, watercolor, mood-board")
    size: str = Field(default="1024x1024", description="Image size")
    quality: str = Field(default="standard", description="Quality: standard or hd")


class MoodBoardRequest(BaseModel):
    project_type: str = Field(..., description="Type of project (residential, commercial, etc.)")
    design_style: str = Field(default="modern", description="Design style")
    materials: str = Field(default="", description="Preferred materials")
    color_palette: str = Field(default="", description="Color preferences")
    climate: str = Field(default="temperate", description="Climate zone")


class FloorPlanRequest(BaseModel):
    building_type: str = Field(..., description="Building type (residential, office, retail, mixed-use)")
    total_area_sqm: float = Field(..., ge=1, description="Total gross floor area in square meters")
    num_floors: int = Field(default=1, ge=1, le=100, description="Number of floors")
    constraints: str = Field(default="", description="Design constraints or requirements")
    site_dimensions: str = Field(default="", description="Site dimensions (e.g., 20m x 30m)")
    style: str = Field(default="efficient", description="Layout style: efficient, open-plan, traditional")


class SiteAnalysisRequest(BaseModel):
    site_description: str = Field(..., description="Site context, dimensions, surroundings")
    latitude: float = Field(default=0, description="Site latitude")
    longitude: float = Field(default=0, description="Site longitude")
    climate_zone: str = Field(default="", description="Climate zone")
    analysis_types: Optional[list[str]] = Field(default=None, description="Types: sun, wind, views, topography, noise, environmental")


class MassingStudyRequest(BaseModel):
    site_description: str = Field(..., description="Site context, dimensions, surroundings")
    constraints: str = Field(default="", description="Zoning or client constraints")
    num_options: int = Field(default=3, ge=1, le=5, description="Number of massing options")


class SketchToRenderRequest(BaseModel):
    sketch_description: str = Field(..., description="Description of the sketch or concept")
    target_style: str = Field(default="photorealistic", description="Target rendering style")
    building_type: str = Field(default="", description="Building type")


class CostEstimateRequest(BaseModel):
    project_description: str = Field(..., description="Project scope and specifications")
    location: str = Field(default="", description="Geographic location")
    building_type: str = Field(default="", description="Residential, commercial, institutional, etc.")
    area_sqm: float = Field(default=0, ge=0, description="Total gross floor area in square meters")


class SustainabilityRequest(BaseModel):
    project_description: str = Field(..., description="Project scope")
    location: str = Field(default="", description="Project location")
    building_type: str = Field(default="", description="Building type")
    area_sqm: float = Field(default=0, ge=0, description="Gross floor area")
    certification_target: str = Field(default="LEED Gold", description="Target certification")


class ZoningRequest(BaseModel):
    project_description: str = Field(..., description="Project description")
    jurisdiction: str = Field(default="", description="Local jurisdiction")
    zoning_district: str = Field(default="", description="Zoning district")
    site_area_sqm: float = Field(default=0, ge=0, description="Site area in sqm")


class StructuralRequest(BaseModel):
    project_description: str = Field(..., description="Project description")
    building_type: str = Field(default="", description="Building type")
    num_floors: int = Field(default=1, ge=1, le=200, description="Number of floors")
    area_sqm: float = Field(default=0, ge=0, description="Total area")
    seismic_zone: str = Field(default="moderate", description="Seismic zone")
    wind_zone: str = Field(default="moderate", description="Wind zone")


class PlanAnalysisRequest(BaseModel):
    plan_description: str = Field(..., description="Description of the architectural plan to analyze")


class GeneralChatRequest(BaseModel):
    message: str = Field(..., description="Message to the architectural AI assistant")
    intent: str = Field(default="general", description="Intent: general, architect, code_compliance, etc.")


# ===========================================================================
# IMAGE GENERATION
# ===========================================================================

@router.post("/concept-image", response_model=dict)
async def generate_concept_image(req: ConceptImageRequest):
    """Generate architectural concept images using DALL·E (Midjourney-style)."""
    return await ai_service.generate_concept_image(
        prompt=req.prompt,
        style=req.style,
        size=req.size,
        quality=req.quality,
    )


# ===========================================================================
# MOOD BOARD / CONCEPT BOARD
# ===========================================================================

@router.post("/mood-board", response_model=dict)
async def generate_mood_board(req: MoodBoardRequest):
    """Generate a comprehensive architectural mood board with materials and design recommendations."""
    return await ai_service.generate_mood_board(
        project_type=req.project_type,
        design_style=req.design_style,
        materials=req.materials,
        color_palette=req.color_palette,
        climate=req.climate,
    )


# ===========================================================================
# FLOOR PLAN GENERATOR (TestFit-style)
# ===========================================================================

@router.post("/floor-plan", response_model=dict)
async def generate_floor_plan(req: FloorPlanRequest):
    """Generate a detailed floor plan layout with room distribution and circulation."""
    return await ai_service.generate_floor_plan(
        building_type=req.building_type,
        total_area_sqm=req.total_area_sqm,
        num_floors=req.num_floors,
        constraints=req.constraints,
        site_dimensions=req.site_dimensions,
        style=req.style,
    )


# ===========================================================================
# SITE ANALYSIS (Autodesk Forma-style)
# ===========================================================================

@router.post("/site-analysis", response_model=dict)
async def analyze_site(req: SiteAnalysisRequest):
    """Comprehensive site analysis: sun, wind, views, topography, environmental."""
    return await ai_service.analyze_site(
        site_description=req.site_description,
        latitude=req.latitude,
        longitude=req.longitude,
        climate_zone=req.climate_zone,
        analysis_types=req.analysis_types,
    )


# ===========================================================================
# MASSING STUDY
# ===========================================================================

@router.post("/massing-study", response_model=dict)
async def massing_study(req: MassingStudyRequest):
    """Generate massing study options for a site."""
    return await ai_service.generate_massing_study(
        site_description=req.site_description,
        constraints=req.constraints,
        num_options=req.num_options,
    )


# ===========================================================================
# RENDER PROMPT GENERATOR (Veras/LookX-style)
# ===========================================================================

@router.post("/render-prompt", response_model=dict)
async def generate_render_prompt(req: RenderPromptRequest):
    """Generate a detailed rendering prompt for Midjourney, DALL·E, or Veras."""
    return await ai_service.generate_render_prompt(
        description=req.description,
        style=req.style,
        time_of_day=req.time_of_day,
        camera_angle=req.camera_angle,
        output_engine=req.output_engine,
    )


# ===========================================================================
# SKETCH-TO-RENDER ANALYSIS (Veras/ArchiVinci-style)
# ===========================================================================

@router.post("/sketch-to-render", response_model=dict)
async def sketch_to_render(req: SketchToRenderRequest):
    """Analyze a sketch and generate guidance for creating a professional render."""
    return await ai_service.sketch_to_render_analysis(
        sketch_description=req.sketch_description,
        target_style=req.target_style,
        building_type=req.building_type,
    )


# ===========================================================================
# COST ESTIMATION
# ===========================================================================

@router.post("/cost-estimate", response_model=dict)
async def cost_estimate(req: CostEstimateRequest):
    """Generate a preliminary construction cost estimate with detailed breakdown."""
    result = await ai_service.estimate_cost(
        project_description=req.project_description,
        location=req.location,
        building_type=req.building_type,
        area_sqm=req.area_sqm,
    )
    return {"estimate": result}


# ===========================================================================
# SUSTAINABILITY REPORT
# ===========================================================================

@router.post("/sustainability", response_model=dict)
async def sustainability_report(req: SustainabilityRequest):
    """Generate a sustainability and energy performance report."""
    return await ai_service.sustainability_report(
        project_description=req.project_description,
        location=req.location,
        building_type=req.building_type,
        area_sqm=req.area_sqm,
        certification_target=req.certification_target,
    )


# ===========================================================================
# ZONING ANALYSIS
# ===========================================================================

@router.post("/zoning", response_model=dict)
async def zoning_analysis(req: ZoningRequest):
    """Analyze zoning requirements and suggest design strategies."""
    return await ai_service.zoning_analysis(
        project_description=req.project_description,
        jurisdiction=req.jurisdiction,
        zoning_district=req.zoning_district,
        site_area_sqm=req.site_area_sqm,
    )


# ===========================================================================
# STRUCTURAL ESTIMATION
# ===========================================================================

@router.post("/structural", response_model=dict)
async def structural_estimation(req: StructuralRequest):
    """Generate preliminary structural system recommendations."""
    return await ai_service.structural_estimation(
        project_description=req.project_description,
        building_type=req.building_type,
        num_floors=req.num_floors,
        area_sqm=req.area_sqm,
        seismic_zone=req.seismic_zone,
        wind_zone=req.wind_zone,
    )


# ===========================================================================
# PLAN ANALYSIS
# ===========================================================================

@router.post("/analyze-plan", response_model=dict)
async def analyze_plan(req: PlanAnalysisRequest):
    """Analyze an architectural plan and provide feedback."""
    result = await ai_service.analyze_plan(plan_description=req.plan_description)
    return {"analysis": result}


# ===========================================================================
# DIRECT CHAT
# ===========================================================================

@router.post("/chat", response_model=dict)
async def direct_chat(req: GeneralChatRequest):
    """Direct chat with the architectural AI assistant."""
    result = await ai_service.chat(message=req.message, intent=req.intent)
    return {"reply": result, "intent": req.intent}


# ===========================================================================
# MODEL LIST
# ===========================================================================

@router.get("/models", response_model=dict)
async def list_available_models():
    """List available AI models and their status."""
    models = {
        "claude": {
            "provider": "Anthropic",
            "model": settings.ANTHROPIC_MODEL,
            "purpose": "Architectural reasoning, design, code compliance, floor plans, site analysis",
            "configured": bool(os.getenv("ANTHROPIC_API_KEY") or settings.ANTHROPIC_API_KEY),
        },
        "gpt4o": {
            "provider": "OpenAI",
            "model": settings.OPENAI_MODEL,
            "purpose": "Cost estimation, general reasoning",
            "configured": bool(os.getenv("OPENAI_API_KEY") or settings.OPENAI_API_KEY),
        },
        "dalle3": {
            "provider": "OpenAI DALL·E 3",
            "model": "dall-e-3",
            "purpose": "Architectural concept images, mood boards, visualizations",
            "configured": bool(os.getenv("OPENAI_API_KEY") or settings.OPENAI_API_KEY),
        },
        "midjourney_style": {
            "provider": "DALL·E (Midjourney-style prompts)",
            "purpose": "Façade concepts, interior styles, presentation visuals from text",
            "configured": bool(os.getenv("OPENAI_API_KEY") or settings.OPENAI_API_KEY),
        },
        "veras_style": {
            "provider": "AI (Veras/LookX-style prompts)",
            "purpose": "Sketch-to-render conversion, CAD to visualization",
            "configured": True,
        },
        "testfit_style": {
            "provider": "AI (TestFit-style layouts)",
            "purpose": "Automatic building layouts, parking, feasibility studies",
            "configured": True,
        },
        "forma_style": {
            "provider": "AI (Autodesk Forma-style analysis)",
            "purpose": "Site planning, sun studies, wind analysis, design options",
            "configured": True,
        },
        "ollama": {
            "provider": "Ollama (local)",
            "purpose": "Local open-source models for offline use",
            "base_url": settings.OLLAMA_BASE_URL,
            "configured": True,
        },
    }
    return {"models": models}


# ===========================================================================
# TOOLS CATALOG
# ===========================================================================

@router.get("/catalog", response_model=dict)
async def tools_catalog():
    """Get the complete catalog of available AI architectural tools."""
    return {
        "categories": [
            {
                "name": "AI Image Generation",
                "tools": [
                    {"id": "concept-image", "name": "Concept Image Generator", "icon": "🖼️", "description": "Midjourney/DALL·E style — generate architectural concepts, mood boards, façade ideas, interior styles from text prompts", "endpoint": "POST /api/v1/tools/concept-image"},
                    {"id": "mood-board", "name": "Mood Board Creator", "icon": "🎨", "description": "Generate comprehensive design mood boards with materials, colors, and facade concepts", "endpoint": "POST /api/v1/tools/mood-board"},
                ]
            },
            {
                "name": "AI-Assisted Design",
                "tools": [
                    {"id": "floor-plan", "name": "Floor Plan Generator", "icon": "📐", "description": "TestFit-style — auto-generate building layouts, room arrangements, and feasibility studies", "endpoint": "POST /api/v1/tools/floor-plan"},
                    {"id": "site-analysis", "name": "Site Analysis", "icon": "🗺️", "description": "Autodesk Forma-style — sun studies, wind analysis, environmental analysis, design options", "endpoint": "POST /api/v1/tools/site-analysis"},
                    {"id": "massing-study", "name": "Massing Study", "icon": "🏗️", "description": "Generate multiple massing options with form, orientation, and GFA analysis", "endpoint": "POST /api/v1/tools/massing-study"},
                ]
            },
            {
                "name": "AI Rendering",
                "tools": [
                    {"id": "render-prompt", "name": "Render Prompt Generator", "icon": "🎬", "description": "Veras/LookX-style — generate detailed rendering prompts for photorealism", "endpoint": "POST /api/v1/tools/render-prompt"},
                    {"id": "sketch-to-render", "name": "Sketch-to-Render", "icon": "✏️", "description": "ArchiVinci-style — convert sketches/CAD drawings into render guidance", "endpoint": "POST /api/v1/tools/sketch-to-render"},
                ]
            },
            {
                "name": "Analysis & Reports",
                "tools": [
                    {"id": "cost-estimate", "name": "Cost Estimation", "icon": "💰", "description": "Preliminary construction cost estimates with detailed breakdowns", "endpoint": "POST /api/v1/tools/cost-estimate"},
                    {"id": "sustainability", "name": "Sustainability Report", "icon": "🌱", "description": "Energy performance, embodied carbon, LEED/BREEAM pathway analysis", "endpoint": "POST /api/v1/tools/sustainability"},
                    {"id": "zoning", "name": "Zoning Analysis", "icon": "📋", "description": "Zoning code analysis, FAR, setbacks, parking, height limits", "endpoint": "POST /api/v1/tools/zoning"},
                    {"id": "structural", "name": "Structural Estimation", "icon": "🔩", "description": "Preliminary structural system recommendations and quantities", "endpoint": "POST /api/v1/tools/structural"},
                    {"id": "analyze-plan", "name": "Plan Analysis", "icon": "🔍", "description": "Review architectural plans for spatial, circulation, and code issues", "endpoint": "POST /api/v1/tools/analyze-plan"},
                ]
            },
        ],
        "chat_models": [
            {"id": "claude", "name": "Claude (Anthropic)", "icon": "🧠", "description": "Primary architectural AI — design reasoning, code compliance, spatial planning"},
            {"id": "gpt4o", "name": "GPT-4o (OpenAI)", "icon": "🤖", "description": "Cost estimation, general reasoning, fallback model"},
            {"id": "dalle3", "name": "DALL·E 3 (OpenAI)", "icon": "🎨", "description": "Image generation for concepts, mood boards, and visualizations"},
        ]
    }