"""
Multi-model AI orchestration service for Architect AI.

Supports multiple AI providers:
- Anthropic Claude (primary for architectural reasoning and design)
- OpenAI GPT (for cost estimation, general chat)
- DALL·E (image generation for concepts, mood boards, renders)
- Optional: local models via Ollama

Architectural AI tools:
- Concept / Mood Board Generation (Midjourney-style via DALL·E)
- Floor Plan & Layout Generator (TestFit-style)
- Site Analysis (sun, wind, massing — Autodesk Forma-style)
- Render Prompt Generator (Veras/LookX-style)
- Sketch-to-Render conversion
- Sustainability & Energy Analysis
"""

import os
import json
import base64
from typing import Optional, AsyncIterator

from app.core.config import settings


# ---------------------------------------------------------------------------
# Provider clients (lazy-initialized)
# ---------------------------------------------------------------------------

class _AIClients:
    _anthropic = None
    _openai = None

    @classmethod
    def anthropic_client(cls):
        if cls._anthropic is None:
            try:
                from anthropic import AsyncAnthropic
                cls._anthropic = AsyncAnthropic(
                    api_key=settings.ANTHROPIC_API_KEY or os.getenv("ANTHROPIC_API_KEY")
                )
            except ImportError:
                cls._anthropic = False
        return cls._anthropic if cls._anthropic is not False else None

    @classmethod
    def openai_client(cls):
        if cls._openai is None and (settings.OPENAI_API_KEY or os.getenv("OPENAI_API_KEY")):
            try:
                from openai import AsyncOpenAI
                cls._openai = AsyncOpenAI(
                    api_key=settings.OPENAI_API_KEY or os.getenv("OPENAI_API_KEY")
                )
            except ImportError:
                cls._openai = False
        return cls._openai if cls._openai is not False else None


# ---------------------------------------------------------------------------
# System prompts
# ---------------------------------------------------------------------------

SYSTEM_PROMPTS = {
    "architect": (
        "You are Architect AI, an expert architectural design assistant. "
        "You specialize in building design, spatial planning, massing studies, "
        "material selection, sustainable design, and construction methodology. "
        "You communicate like a senior architect mentoring a colleague — precise, "
        "thoughtful, and always grounded in real-world feasibility. "
        "When suggesting designs, consider: site context, climate, local materials, "
        "building codes, structural logic, and human experience. "
        "Use architectural terminology correctly. Cite relevant precedents when helpful. "
        "Never propose unsafe or structurally unsound solutions."
    ),
    "code_compliance": (
        "You are a building code and zoning compliance specialist. "
        "Your ONLY job is to analyze questions against provided code documents. "
        "You MUST cite the specific code section for every claim you make. "
        "If the provided documents don't contain relevant information, say so clearly "
        "and recommend consulting the local building authority. "
        "Never guess or rely on parametric knowledge — building codes vary by jurisdiction."
    ),
    "cost_estimator": (
        "You are a construction cost estimator. Provide detailed cost breakdowns "
        "for architectural projects including: materials, labor, equipment, permits, "
        "and contingencies. Always note that estimates are preliminary and subject to "
        "local market conditions. Provide ranges (low/medium/high) when appropriate. "
        "Include assumptions about location, quality level, and market conditions."
    ),
    "render_prompt": (
        "You are an architectural visualization specialist. Generate detailed, "
        "technically precise prompts for architectural rendering engines. "
        "Describe: camera angles, lighting conditions (time of day, natural/artificial), "
        "material finishes, atmosphere, scale, and key architectural elements to highlight. "
        "Optimize for photorealism and design communication."
    ),
    "floor_plan": (
        "You are an expert architectural space planner and layout designer. "
        "You generate detailed floor plan descriptions, room arrangements, "
        "circulation patterns, and spatial organization strategies. "
        "You understand building codes for egress, ADA/accessibility, minimum room sizes, "
        "and functional adjacencies. Output structured, implementable layouts."
    ),
    "site_analysis": (
        "You are a site analysis and environmental design specialist. "
        "You analyze solar orientation, prevailing winds, topography, views, "
        "noise, and microclimate. You provide actionable design recommendations "
        "for building placement, massing, and landscape integration."
    ),
    "sustainability": (
        "You are a sustainable design and green building specialist. "
        "You analyze energy performance, embodied carbon, passive design strategies, "
        "renewable energy integration, water management, and material sustainability. "
        "Reference LEED, BREEAM, Passive House, and local green building standards."
    ),
    "general": (
        "You are Architect AI, a comprehensive architectural assistant. "
        "You help with design, planning, code compliance, cost estimation, "
        "and project management. You are practical, knowledgeable, and always "
        "consider the real-world implications of architectural decisions. "
        "When you don't know something specific to a jurisdiction or project, "
        "you are clear about the limits of your knowledge."
    ),
}

# Intent routing map
INTENT_TO_MODEL = {
    "general": "claude",
    "code_compliance": "claude",
    "plan_reading": "claude",
    "render": "claude",
    "massing": "claude",
    "cost_estimate": "openai",
    "floor_plan": "claude",
    "site_analysis": "claude",
    "sustainability": "claude",
}


# ---------------------------------------------------------------------------
# Streaming chat
# ---------------------------------------------------------------------------

async def stream_chat(
    message: str,
    intent: str = "general",
    context: Optional[list[dict]] = None,
    model_preference: Optional[str] = None,
) -> AsyncIterator[str]:
    model = model_preference or INTENT_TO_MODEL.get(intent, "claude")
    system_prompt = SYSTEM_PROMPTS.get(intent, SYSTEM_PROMPTS["general"])

    messages = [{"role": "system", "content": system_prompt}]
    if context:
        context_text = "\n".join(
            f"{c.get('label', 'Context')}: {c.get('content', '')}" for c in context
        )
        if context_text:
            messages.append({"role": "system", "content": f"Project context:\n{context_text}"})
    messages.append({"role": "user", "content": message})

    if model == "openai":
        async for chunk in _stream_openai(messages):
            yield chunk
    else:
        async for chunk in _stream_claude(messages):
            yield chunk


async def chat(
    message: str,
    intent: str = "general",
    context: Optional[list[dict]] = None,
    model_preference: Optional[str] = None,
) -> str:
    chunks = []
    async for chunk in stream_chat(message, intent, context, model_preference):
        chunks.append(chunk)
    return "".join(chunks)


# ---------------------------------------------------------------------------
# Provider streaming
# ---------------------------------------------------------------------------

async def _stream_claude(messages: list[dict]) -> AsyncIterator[str]:
    client = _AIClients.anthropic_client()
    if not client:
        yield (
            "Claude API is not configured. Set ANTHROPIC_API_KEY in your "
            ".env file or contact your administrator to enable AI features.\n\n"
            "For now, I can still help with project management, file organization, "
            "and compliance document storage."
        )
        return
    try:
        system = None
        user_messages = []
        for m in messages:
            if m["role"] == "system":
                if system is None:
                    system = m["content"]
                else:
                    system += "\n\n" + m["content"]
            else:
                user_messages.append(m)
        async with client.messages.stream(
            model="claude-sonnet-4-20250514",
            max_tokens=4096,
            system=system or "",
            messages=user_messages,
        ) as stream:
            async for text in stream.text_stream:
                yield text
    except Exception as e:
        yield f"\n\n[AI service temporarily unavailable: {str(e)}]"


async def _stream_openai(messages: list[dict]) -> AsyncIterator[str]:
    client = _AIClients.openai_client()
    if not client:
        yield (
            "OpenAI API is not configured. Set OPENAI_API_KEY in your "
            ".env file. Falling back to Claude if available..."
        )
        async for chunk in _stream_claude(messages):
            yield chunk
        return
    try:
        stream = await client.chat.completions.create(
            model="gpt-4o",
            messages=messages,
            max_tokens=4096,
            stream=True,
        )
        async for chunk in stream:
            if chunk.choices[0].delta.content:
                yield chunk.choices[0].delta.content
    except Exception as e:
        yield f"\n\n[AI service temporarily unavailable: {str(e)}]"


# ===========================================================================
# DALL·E IMAGE GENERATION (Midjourney/DALL·E style)
# ===========================================================================

async def generate_concept_image(
    prompt: str,
    style: str = "architectural",
    size: str = "1024x1024",
    quality: str = "standard",
) -> dict:
    """
    Generate architectural concept images using DALL·E.
    Styles: architectural, photorealistic, sketch, watercolor, mood-board
    """
    client = _AIClients.openai_client()
    if not client:
        return {
            "success": False,
            "error": "OpenAI API key not configured. Set OPENAI_API_KEY in .env file.",
            "image_urls": [],
        }

    # Enhance prompt for architectural quality
    style_map = {
        "architectural": "architectural visualization, professional photography, 4K, volumetric lighting",
        "photorealistic": "photorealistic rendering, 8K, hyperrealistic, professional architectural photography, detailed textures",
        "sketch": "architectural sketch, hand-drawn, conceptual, charcoal and pen, artistic",
        "watercolor": "architectural watercolor rendering, artistic, soft colors, professional presentation",
        "mood-board": "architectural mood board, material palette, color scheme, design inspiration, collage style",
    }
    style_suffix = style_map.get(style, style_map["architectural"])
    enhanced_prompt = f"Architectural design concept: {prompt}, {style_suffix}"

    try:
        response = await client.images.generate(
            model="dall-e-3",
            prompt=enhanced_prompt,
            size=size,
            quality=quality,
            n=1,
        )
        image_url = response.data[0].url if response.data else None
        revised_prompt = response.data[0].revised_prompt if response.data and hasattr(response.data[0], 'revised_prompt') else None
        return {
            "success": True,
            "image_url": image_url,
            "image_urls": [image_url] if image_url else [],
            "revised_prompt": revised_prompt,
            "style": style,
        }
    except Exception as e:
        return {"success": False, "error": str(e), "image_urls": []}


# ===========================================================================
# MOOD BOARD / CONCEPT BOARD GENERATION
# ===========================================================================

async def generate_mood_board(
    project_type: str,
    design_style: str = "modern",
    materials: str = "",
    color_palette: str = "",
    climate: str = "temperate",
) -> dict:
    """Generate a comprehensive architectural mood board with material and design recommendations."""
    analysis_prompt = (
        f"Create a detailed architectural mood board analysis for:\n"
        f"Project Type: {project_type}\n"
        f"Design Style: {design_style}\n"
        f"Preferred Materials: {materials or 'Not specified'}\n"
        f"Color Palette: {color_palette or 'Not specified'}\n"
        f"Climate: {climate}\n\n"
        "Provide a comprehensive mood board description including:\n"
        "1. **FACADE IDEAS** - Describe 3-4 facade concepts with materials and textures\n"
        "2. **MATERIAL PALETTE** - Primary and accent materials with color codes\n"
        "3. **INTERIOR STYLES** - Key interior design elements and atmosphere\n"
        "4. **PRECEDENT BUILDINGS** - 3-5 reference buildings that inspire this design\n"
        "5. **LANDSCAPE & CONTEXT** - Site integration and outdoor spaces\n"
        "6. **LIGHTING CONCEPT** - Natural and artificial lighting strategy\n\n"
        "Format as a professional design brief suitable for client presentation."
    )
    result = await chat(analysis_prompt, intent="architect")

    # Also generate DALL·E prompt for visual mood board
    image_prompt = (
        f"Architectural mood board collage for {project_type} in {design_style} style. "
        f"Include material samples of {materials or 'wood, concrete, glass, steel'}, "
        f"color swatches in {color_palette or 'earth tones with accent blues'}, "
        f"facade fragments, texture close-ups, architectural detail shots, "
        f"professional presentation board layout, clean design, high resolution"
    )

    return {
        "mood_board_analysis": result,
        "image_generation_prompt": image_prompt,
        "project_type": project_type,
        "design_style": design_style,
    }


# ===========================================================================
# FLOOR PLAN & LAYOUT GENERATOR (TestFit-style)
# ===========================================================================

async def generate_floor_plan(
    building_type: str,
    total_area_sqm: float,
    num_floors: int = 1,
    constraints: str = "",
    site_dimensions: str = "",
    style: str = "efficient",
) -> dict:
    """Generate a detailed floor plan layout description."""
    prompt = (
        f"Design a detailed floor plan layout for:\n"
        f"Building Type: {building_type}\n"
        f"Total Area: {total_area_sqm} sqm\n"
        f"Number of Floors: {num_floors}\n"
        f"Site Dimensions: {site_dimensions or 'Standard rectangular lot'}\n"
        f"Design Style: {style}\n"
        f"Constraints: {constraints or 'Standard building codes and accessibility'}\n\n"
        "Provide a comprehensive floor plan description including:\n"
        "1. **PROGRAM DISTRIBUTION** - Room list with approximate areas per floor\n"
        "2. **SPATIAL ORGANIZATION** - Layout logic (linear, courtyard, central core, etc.)\n"
        "3. **CIRCULATION** - Corridors, stairs, elevators, flow patterns\n"
        "4. **ADJACENCY MATRIX** - Key room relationships and proximity requirements\n"
        "5. **NATURAL LIGHT** - Window placement and daylight optimization\n"
        "6. **ACCESSIBILITY** - ADA/universal design compliance notes\n"
        "7. **EGRESS** - Fire exits and safety considerations\n"
        "8. **DIMENSIONS** - Key room dimensions and overall footprint\n\n"
        "Be specific with measurements. Format as a structured design document."
    )
    result = await chat(prompt, intent="floor_plan")
    return {
        "floor_plan": result,
        "building_type": building_type,
        "total_area_sqm": total_area_sqm,
        "num_floors": num_floors,
    }


# ===========================================================================
# SITE ANALYSIS (Autodesk Forma-style)
# ===========================================================================

async def analyze_site(
    site_description: str,
    latitude: float = 0,
    longitude: float = 0,
    climate_zone: str = "",
    analysis_types: list[str] = None,
) -> dict:
    """Comprehensive site analysis including sun, wind, views, and environmental factors."""
    if analysis_types is None:
        analysis_types = ["sun", "wind", "views", "topography", "noise", "environmental"]

    location_info = ""
    if latitude and longitude:
        location_info = f"\nCoordinates: {latitude}, {longitude}"
    if climate_zone:
        location_info += f"\nClimate Zone: {climate_zone}"

    prompt = (
        f"Perform a comprehensive site analysis for:\n"
        f"Site: {site_description}{location_info}\n"
        f"Analysis requested: {', '.join(analysis_types)}\n\n"
        "Provide detailed analysis for each category:\n\n"
        "1. **SUN STUDIES** - Solar path, shadow analysis by season, optimal building orientation, "
        "glazing recommendations, shading strategies, daylight autonomy estimate\n\n"
        "2. **WIND ANALYSIS** - Prevailing wind directions by season, natural ventilation "
        "opportunities, wind protection strategies, outdoor comfort zones\n\n"
        "3. **VIEWS & VISTAS** - Best viewing angles, framing strategies, privacy considerations, "
        "visual connections to context\n\n"
        "4. **TOPOGRAPHY** - Slope analysis, drainage patterns, cut/fill considerations, "
        "building platform strategy\n\n"
        "5. **NOISE ANALYSIS** - Noise sources, buffer strategies, acoustic design recommendations\n\n"
        "6. **ENVIRONMENTAL** - Vegetation, wildlife corridors, water bodies, microclimate factors, "
        "heat island mitigation\n\n"
        "7. **DESIGN RECOMMENDATIONS** - Summary of key design moves based on all analyses\n\n"
        "Format as a professional site analysis report with clear, actionable recommendations."
    )
    result = await chat(prompt, intent="site_analysis")
    return {
        "site_analysis": result,
        "site_description": site_description,
        "analysis_types": analysis_types,
    }


# ===========================================================================
# MASSING STUDY GENERATOR
# ===========================================================================

async def generate_massing_study(
    site_description: str,
    constraints: str = "",
    num_options: int = 3,
) -> dict:
    """Generate massing study options for a site."""
    prompt = (
        f"Generate {num_options} massing study options for a site with the "
        f"following description:\n{site_description}\n\n"
        f"Constraints to consider:\n{constraints or 'Standard zoning setbacks and height limits'}\n\n"
        "For each option, describe: overall form and orientation, height and "
        "setbacks, relationship to context, advantages and disadvantages, "
        "and approximate gross floor area. Include a simple ASCII diagram "
        "showing the massing form for each option."
    )
    result = await chat(prompt, intent="massing")
    return {"study": result, "num_options": num_options}


# ===========================================================================
# RENDER PROMPT GENERATOR (Veras/LookX-style — Sketch→Render)
# ===========================================================================

async def generate_render_prompt(
    description: str,
    style: str = "photorealistic",
    time_of_day: str = "golden hour",
    camera_angle: str = "",
    output_engine: str = "midjourney",
) -> dict:
    """Generate a detailed rendering prompt for visualization engines like Midjourney, DALL·E, Veras."""
    prompt = (
        f"Create a highly detailed {output_engine} rendering prompt for an architectural visualization.\n\n"
        f"BUILDING/SPACE: {description}\n"
        f"RENDER STYLE: {style}\n"
        f"TIME OF DAY: {time_of_day}\n"
        f"CAMERA: {camera_angle or 'Best architectural angle (hero shot, 2-point perspective)'}\n\n"
        "Generate a prompt that includes:\n"
        "- Precise camera position, lens, and angle description\n"
        "- Detailed lighting setup (natural + artificial if applicable)\n"
        "- Specific material finishes with textures\n"
        "- Entourage: people, vegetation, furniture, vehicles for scale\n"
        "- Atmosphere: weather, mood, fog/haze level\n"
        "- Post-processing style (color grading, contrast, film look)\n"
        "- Format: --ar 16:9 --style architectural --v 6.0 style parameters\n\n"
        f"Output the prompt ready to paste into {output_engine}."
    )
    result = await chat(prompt, intent="render_prompt")
    return {
        "render_prompt": result,
        "style": style,
        "time_of_day": time_of_day,
        "output_engine": output_engine,
    }


# ===========================================================================
# SKETCH-TO-RENDER ANALYSIS
# ===========================================================================

async def sketch_to_render_analysis(
    sketch_description: str,
    target_style: str = "photorealistic",
    building_type: str = "",
) -> dict:
    """Analyze a sketch description and generate guidance for turning it into a render."""
    prompt = (
        f"Analyze this architectural sketch/concept and provide guidance for "
        f"creating a professional {target_style} render:\n\n"
        f"SKETCH DESCRIPTION: {sketch_description}\n"
        f"BUILDING TYPE: {building_type or 'Infer from description'}\n\n"
        "Provide:\n"
        "1. **FORM ANALYSIS** - Key geometric forms and masses identified\n"
        "2. **MATERIAL INTERPRETATION** - What materials would bring this sketch to life\n"
        "3. **LIGHTING STRATEGY** - How to light the scene for maximum impact\n"
        "4. **DETAILING SUGGESTIONS** - Specific architectural details to develop\n"
        "5. **DALL-E / MIDJOURNEY PROMPT** - A ready-to-use AI image generation prompt\n"
        "6. **VERAS / LOOKX SETTINGS** - Suggested render engine settings for this scene"
    )
    result = await chat(prompt, intent="architect")
    return {
        "analysis": result,
        "sketch_description": sketch_description,
        "target_style": target_style,
    }


# ===========================================================================
# PLAN ANALYSIS
# ===========================================================================

async def analyze_plan(plan_description: str) -> str:
    """Analyze an architectural plan and provide feedback."""
    prompt = (
        "Analyze the following architectural plan description. "
        "Evaluate: spatial organization, circulation, natural light, "
        "structural logic, program adjacency, and code compliance concerns. "
        "Be constructive and specific.\n\n"
        f"Plan description:\n{plan_description}"
    )
    return await chat(prompt, intent="general")


# ===========================================================================
# COST ESTIMATION
# ===========================================================================

async def estimate_cost(
    project_description: str,
    location: str = "",
    building_type: str = "",
    area_sqm: float = 0,
) -> str:
    """Generate a construction cost estimate."""
    prompt = (
        f"Generate a preliminary construction cost estimate for:\n"
        f"Project: {project_description}\n"
        f"Location: {location or 'Not specified'}\n"
        f"Building type: {building_type or 'Not specified'}\n"
        f"Approximate area: {area_sqm} sqm\n\n"
        "Provide a breakdown by: site work, foundation, structure, "
        "envelope, interiors, MEP systems, finishes, and contingencies. "
        "Give ranges (low/medium/high) and note all assumptions."
    )
    return await chat(prompt, intent="cost_estimate")


# ===========================================================================
# SUSTAINABILITY / ENERGY ANALYSIS
# ===========================================================================

async def sustainability_report(
    project_description: str,
    location: str = "",
    building_type: str = "",
    area_sqm: float = 0,
    certification_target: str = "LEED Gold",
) -> dict:
    """Generate a sustainability and energy performance report."""
    prompt = (
        f"Generate a comprehensive sustainability analysis for:\n"
        f"Project: {project_description}\n"
        f"Location: {location}\n"
        f"Building Type: {building_type}\n"
        f"Approximate Area: {area_sqm} sqm\n"
        f"Certification Target: {certification_target}\n\n"
        "Provide a detailed report covering:\n"
        "1. **PASSIVE DESIGN STRATEGIES** - Orientation, shading, natural ventilation, thermal mass\n"
        "2. **ENERGY PERFORMANCE** - EUI estimate, renewable potential, HVAC strategy\n"
        "3. **EMBODIED CARBON** - Material carbon footprint, low-carbon alternatives\n"
        "4. **WATER MANAGEMENT** - Rainwater harvesting, greywater, low-flow fixtures\n"
        "5. **MATERIAL SUSTAINABILITY** - Local materials, recycled content, certifications\n"
        "6. **CERTIFICATION PATHWAY** - Credit-by-credit assessment for {certification_target}\n"
        "7. **COST-BENEFIT** - ROI on key sustainability features\n"
        "8. **RECOMMENDATIONS** - Priority actions ranked by impact\n\n"
        "Format as a professional sustainability report with concrete metrics where possible."
    )
    result = await chat(prompt, intent="sustainability")
    return {
        "sustainability_report": result,
        "certification_target": certification_target,
        "building_type": building_type,
    }


# ===========================================================================
# ZONING & CODE ANALYSIS
# ===========================================================================

async def zoning_analysis(
    project_description: str,
    jurisdiction: str = "",
    zoning_district: str = "",
    site_area_sqm: float = 0,
) -> dict:
    """Analyze zoning requirements and suggest design strategies."""
    prompt = (
        f"Perform a zoning and land-use analysis for:\n"
        f"Project: {project_description}\n"
        f"Jurisdiction: {jurisdiction or 'General / International Building Code'}\n"
        f"Zoning District: {zoning_district or 'Not specified'}\n"
        f"Site Area: {site_area_sqm} sqm\n\n"
        "Provide a comprehensive zoning analysis covering:\n"
        "1. **PERMITTED USES** - Likely permitted and conditional uses\n"
        "2. **DENSITY LIMITS** - FAR, dwelling units, height limits\n"
        "3. **SETBACKS & YARDS** - Front, side, rear setbacks\n"
        "4. **PARKING REQUIREMENTS** - Estimated parking count needed\n"
        "5. **HEIGHT & BULK** - Maximum height, building envelope\n"
        "6. **OPEN SPACE** - Required open space or lot coverage limits\n"
        "7. **DESIGN STRATEGIES** - How to maximize buildable area within constraints\n"
        "8. **VARIANCES** - Potential variance opportunities\n\n"
        "IMPORTANT: Note that this is a preliminary analysis. Always verify with "
        "the local planning department and a licensed architect."
    )
    result = await chat(prompt, intent="code_compliance")
    return {
        "zoning_analysis": result,
        "jurisdiction": jurisdiction,
        "zoning_district": zoning_district,
    }


# ===========================================================================
# STRUCTURAL ESTIMATION
# ===========================================================================

async def structural_estimation(
    project_description: str,
    building_type: str = "",
    num_floors: int = 1,
    area_sqm: float = 0,
    seismic_zone: str = "moderate",
    wind_zone: str = "moderate",
) -> dict:
    """Generate preliminary structural system recommendations."""
    prompt = (
        f"Recommend structural systems for:\n"
        f"Project: {project_description}\n"
        f"Building Type: {building_type}\n"
        f"Floors: {num_floors}\n"
        f"Area: {area_sqm} sqm\n"
        f"Seismic Zone: {seismic_zone}\n"
        f"Wind Zone: {wind_zone}\n\n"
        "Provide:\n"
        "1. **RECOMMENDED STRUCTURAL SYSTEM** - Material and system type (steel frame, RC, timber, composite)\n"
        "2. **FOUNDATION TYPE** - Based on building scale and assumed soil conditions\n"
        "3. **COLUMN GRID** - Optimal spacing and rationale\n"
        "4. **LATERAL SYSTEM** - Wind/seismic resistance strategy\n"
        "5. **FLOOR SYSTEM** - Slab type and span recommendations\n"
        "6. **CONSTRUCTION METHODOLOGY** - Sequencing and key considerations\n"
        "7. **MATERIAL QUANTITIES** - Rough estimates of steel/concrete per sqm\n"
        "8. **COST IMPLICATIONS** - Comparative costs of different structural options\n\n"
        "DISCLAIMER: This is conceptual only. All structural design must be "
        "performed and stamped by a licensed structural engineer."
    )
    result = await chat(prompt, intent="architect")
    return {
        "structural_estimation": result,
        "num_floors": num_floors,
        "building_type": building_type,
    }