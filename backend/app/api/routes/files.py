import shutil
import tempfile
import uuid
from pathlib import Path

from fastapi import APIRouter, UploadFile, File

from app.models.schemas import FileUploadOut
from app.services import file_service

router = APIRouter(prefix="/files", tags=["files"])


@router.post("/upload", response_model=FileUploadOut)
async def upload_file(project_id: uuid.UUID, file: UploadFile = File(...)):
    with tempfile.NamedTemporaryFile(delete=False, suffix=Path(file.filename).suffix) as tmp:
        shutil.copyfileobj(file.file, tmp)
        tmp_path = tmp.name

    result = await file_service.ingest_file(tmp_path, file.filename)

    return FileUploadOut(
        id=uuid.uuid4(),
        filename=file.filename,
        file_type=result["file_type"],
        parsed_metadata=result["parsed_metadata"],
    )
