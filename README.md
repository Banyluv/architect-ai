# Architect AI

An AI assistant platform for architects — individuals and firms — covering
conversational design help, grounded building-code/zoning lookup, CAD/BIM
file reading, generative massing, and rendering, in one workspace.

This repo is a **working scaffold**: the architecture, routing, database
models, and UI are wired up end-to-end; the compute-heavy pieces (RAG
retrieval, rendering, generative massing) are stubbed with clear `TODO`s
so you can drop in real model calls/data without restructuring anything.

## What's included

**Backend** (`/backend`, FastAPI + PostgreSQL + Celery/Redis)
- `app/main.py` — API entrypoint, CORS, route registration
- `app/api/routes/` — `auth`, `projects`, `chat`, `compliance`, `files`
- `app/services/llm_service.py` — chat orchestrator; routes each message to
  the right specialized tool (general chat, code compliance, rendering,
  massing, cost estimate, plan reading)
- `app/services/rag_service.py` — retrieval-grounded building code/zoning
  Q&A (pgvector-based; never answers compliance questions from memory alone)
- `app/services/file_service.py` — ingests DWG/DXF/IFC/PDF/image uploads
  and extracts structured metadata (walls, spaces, storeys, layers)
- `app/services/render_service.py` — Celery tasks for photoreal rendering,
  generative floor-plan layouts, and text-to-3D massing concepts
- `app/db/models.py` — Organizations (individual/company), Users, Projects,
  ProjectFiles, ChatMessages, ComplianceDocuments (with pgvector embeddings)

**Frontend** (`/frontend`, React + Vite)
- Drafting-table visual theme: warm concrete paper background, blueprint
  blue for navigation, and a "redline" red-pen accent for AI annotations
  and citations — deliberately not a generic SaaS look
- `Sidebar` — project switcher + section nav
- `ProjectDashboard` — create/list projects (name, site location, jurisdiction)
- `ChatPanel` — the main assistant interface, tags each reply with which
  tool handled it (compliance lookup, render, massing, etc.)
- `CompliancePanel` — direct code/zoning Q&A with a visible confidence badge

## Running it locally

```bash
cd architect-ai
cp backend/.env.example backend/.env   # then add your ANTHROPIC_API_KEY
docker compose up --build
```

- Backend: http://localhost:8000 (docs at `/docs`)
- Frontend: http://localhost:5173

## What's stubbed and needs real implementation

| Area | File | What to add |
|---|---|---|
| Embeddings + vector search | `rag_service.py` | Pick an embedding provider (Voyage AI, OpenAI, or local), implement `embed_text` and the pgvector similarity query |
| Building code / zoning data | — | Load jurisdiction-specific code text into `compliance_documents`, chunked and embedded |
| DWG parsing | `file_service.py` | DWG isn't open-format — integrate Autodesk Platform Services (APS) Model Derivative API to convert DWG → DXF/IFC first |
| Vision plan-reading | `file_service.py::analyze_plan_image` | Call Claude's vision endpoint with a structured extraction prompt |
| Rendering pipeline | `render_service.py::generate_visualization` | Blender headless for base 3D render + Stable Diffusion/ControlNet for style pass |
| Generative massing | `render_service.py::generate_layout` | Start with a constraint-based space-planning solver (explainable), layer in a diffusion model later once you have training data |
| Auth on protected routes | `projects.py` | Add a `get_current_user` dependency (JWT decode) and scope projects to `organization_id` |

## Suggested build order (MVP → full platform)

1. **Chat + compliance RAG** — get one jurisdiction's code loaded and the
   compliance Q&A actually grounded; this is the highest trust/lowest
   novelty-risk feature to ship first.
2. **File upload + plan reading** — DXF/IFC parsing and vision-based image
   plan reading, so users can bring existing drawings into the assistant.
3. **Cost estimation** — quantity takeoffs from parsed files + local
   material/labor cost data.
4. **Rendering pipeline** — Blender + Stable Diffusion pass for concept
   visuals.
5. **Generative massing** — floor plan / massing generation, the most
   R&D-heavy piece; save for last.

## Individual vs. company tiers

The `Organization` model already distinguishes `account_type` (individual
vs. company) and `seats`. Gate features like multi-user project access,
role-based permissions, and audit trails behind `account_type == "company"`
in the route layer as you build out billing.
