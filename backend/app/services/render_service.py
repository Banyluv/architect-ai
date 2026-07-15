"""
Async job pipeline for compute-heavy work:
  - Photoreal rendering from CAD/3D exports (Blender headless + Stable Diffusion/ControlNet pass)
  - Generative massing / floor-plan suggestions
  - 3D concept generation from text or sketch input

These are queued as Celery tasks rather than run inline in the request/
response cycle, since renders can take from seconds to minutes. The API
layer returns a job_id immediately; the frontend polls or subscribes via
websocket for status.
"""
from celery import Celery

from app.core.config import settings

celery_app = Celery("architect_ai", broker=settings.REDIS_URL, backend=settings.REDIS_URL)


@celery_app.task(name="render.generate_visualization")
def generate_visualization(project_id: str, source_file_key: str, style: str = "photoreal") -> dict:
    """
    1. Pull the source 3D export (OBJ/FBX/glTF) or CAD viewport image.
    2. Render a base pass (Blender headless, if a full 3D model exists).
    3. Optionally run a Stable Diffusion + ControlNet pass for style/materials.
    4. Upload result to object storage, return its key.
    """
    # TODO: implement actual render pipeline
    return {"status": "queued", "project_id": project_id, "style": style}


@celery_app.task(name="massing.generate_layout")
def generate_layout(project_id: str, site_constraints: dict, program: dict) -> dict:
    """
    Generative space-planning: given a site boundary/constraints and a
    program (e.g. {"bedrooms": 3, "bathrooms": 2, "total_sqft": 1800}),
    produce candidate floor plan layouts.

    Approach options:
      - Graph-based space planning + constraint solving (deterministic,
        explainable — good starting point)
      - Fine-tuned diffusion model on floor plan datasets (House-GAN++ style)
        for more organic/varied outputs once you have training data
    """
    # TODO: implement layout generation
    return {"status": "queued", "project_id": project_id}


@celery_app.task(name="massing.generate_3d_concept")
def generate_3d_concept(project_id: str, prompt: str) -> dict:
    """Text/sketch-to-3D massing concept via a text-to-3D provider."""
    # TODO: integrate a text-to-3D API for early massing studies
    return {"status": "queued", "project_id": project_id}
