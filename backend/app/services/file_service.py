"""
Ingests architectural files (DWG/DXF/IFC/PDF/images), extracts structured
metadata, and stores both the raw file and its parsed representation.

Different formats need different libraries:
  - IFC (BIM)      -> ifcopenshell
  - DWG/DXF        -> ezdxf (DXF) or Autodesk Platform Services API (DWG)
  - PDF (drawings) -> pdf2image + vision model for plan reading
  - Images/sketches-> vision model (Claude/GPT-4V) directly
"""
import uuid
from pathlib import Path

SUPPORTED_TYPES = {"dwg", "dxf", "ifc", "pdf", "png", "jpg", "jpeg"}


def detect_file_type(filename: str) -> str:
    ext = Path(filename).suffix.lower().lstrip(".")
    if ext not in SUPPORTED_TYPES:
        raise ValueError(f"Unsupported file type: .{ext}")
    return ext


async def parse_ifc(file_path: str) -> dict:
    """
    Extract building elements (walls, doors, spaces, storeys) from an IFC file.
    Requires ifcopenshell.
    """
    import ifcopenshell

    model = ifcopenshell.open(file_path)
    storeys = model.by_type("IfcBuildingStorey")
    spaces = model.by_type("IfcSpace")
    walls = model.by_type("IfcWall")

    return {
        "storeys": [s.Name for s in storeys],
        "space_count": len(spaces),
        "wall_count": len(walls),
        "schema": model.schema,
    }


async def parse_dxf(file_path: str) -> dict:
    """Extract layers, entity counts, and bounding box from a DXF file."""
    import ezdxf

    doc = ezdxf.readfile(file_path)
    msp = doc.modelspace()
    layers = [layer.dxf.name for layer in doc.layers]
    entity_counts: dict[str, int] = {}
    for entity in msp:
        entity_counts[entity.dxftype()] = entity_counts.get(entity.dxftype(), 0) + 1

    return {"layers": layers, "entity_counts": entity_counts}


async def analyze_plan_image(file_path: str) -> dict:
    """
    Send a scanned/exported plan image to a vision-capable LLM to extract
    room labels, approximate dimensions, and a text description of the
    layout. Stubbed here — wire to Anthropic's vision API with the image
    as base64 input.
    """
    return {
        "note": "Vision-based plan reading not yet wired up.",
        "todo": "Send image to Claude vision endpoint with a structured "
                "extraction prompt (rooms, dimensions, north arrow, scale).",
    }


async def ingest_file(file_path: str, filename: str) -> dict:
    file_type = detect_file_type(filename)
    storage_key = f"uploads/{uuid.uuid4()}_{filename}"

    parsed_metadata: dict = {}
    if file_type == "ifc":
        parsed_metadata = await parse_ifc(file_path)
    elif file_type == "dxf":
        parsed_metadata = await parse_dxf(file_path)
    elif file_type in ("png", "jpg", "jpeg", "pdf"):
        parsed_metadata = await analyze_plan_image(file_path)
    elif file_type == "dwg":
        parsed_metadata = {
            "note": "DWG requires Autodesk Platform Services (APS) API "
                    "conversion to DXF/IFC before parsing — see APS Model "
                    "Derivative API."
        }

    return {
        "storage_key": storage_key,
        "file_type": file_type,
        "parsed_metadata": parsed_metadata,
    }
