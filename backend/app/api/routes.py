import shutil
import uuid
from pathlib import Path
from typing import Optional

from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from fastapi.responses import FileResponse

from app.api.schemas import (
    LinkTranscriptionRequest,
    TranscriptionDetailResponse,
    TranscriptionJobResponse,
)
from app.config import settings
from app.worker.task_queue import job_manager

router = APIRouter(prefix="/api/v1", tags=["Transcription"])


@router.post("/transcribe/link", response_model=TranscriptionJobResponse)
async def transcribe_link(request: LinkTranscriptionRequest):
    """
    Submits a social media video link (YouTube, TikTok, Instagram, Twitter/X, Facebook)
    for background audio extraction and transcription.
    """
    job = await job_manager.create_job(
        source_type="link",
        source_value=request.url,
        language=request.language,
        model_name=request.model,
    )
    return TranscriptionJobResponse(
        job_id=job.id,
        status=job.status.value,
        progress=job.progress,
        title=job.title,
        duration=job.duration,
        error=job.error,
        created_at=job.created_at,
    )


@router.post("/transcribe/upload", response_model=TranscriptionJobResponse)
async def transcribe_upload(
    file: UploadFile = File(...),
    language: Optional[str] = Form("id"),
    model: Optional[str] = Form("large-v3-turbo"),
):
    """
    Uploads a direct video or audio file (MP4, MKV, MOV, MP3, WAV, etc.)
    for transcription.
    """
    filename = file.filename or f"upload_{uuid.uuid4()}"
    suffix = Path(filename).suffix.lower()
    temp_file_path = settings.TEMP_DIR / f"{uuid.uuid4()}{suffix}"

    try:
        with open(temp_file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save uploaded file: {str(e)}")

    job = await job_manager.create_job(
        source_type="upload",
        source_value=str(temp_file_path),
        language=language,
        model_name=model,
    )

    return TranscriptionJobResponse(
        job_id=job.id,
        status=job.status.value,
        progress=job.progress,
        title=filename,
        duration=0.0,
        error=job.error,
        created_at=job.created_at,
    )


@router.get("/jobs", response_model=list[TranscriptionJobResponse])
async def list_jobs():
    """
    Returns all transcription jobs ordered by newest first.
    """
    jobs = job_manager.get_all_jobs()
    return [
        TranscriptionJobResponse(
            job_id=job.id,
            status=job.status.value,
            progress=job.progress,
            title=job.title,
            duration=job.duration,
            error=job.error,
            created_at=job.created_at,
        )
        for job in jobs
    ]


@router.delete("/jobs/{job_id}")
async def delete_job(job_id: str):
    """
    Removes a transcription job and its associated exported files.
    """
    deleted = job_manager.delete_job(job_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Job not found")
    return {"message": "Job deleted successfully", "job_id": job_id}


@router.get("/jobs/{job_id}", response_model=TranscriptionDetailResponse)
async def get_job_status(job_id: str):
    """
    Retrieves the real-time status, progress, and result of a transcription job.
    """
    job = job_manager.get_job(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    return TranscriptionDetailResponse(
        job_id=job.id,
        status=job.status.value,
        progress=job.progress,
        title=job.title,
        duration=job.duration,
        error=job.error,
        created_at=job.created_at,
        result=job.result,
        output_files=job.output_files,
    )


@router.get("/jobs/{job_id}/download/{export_format}")
async def download_transcript_file(job_id: str, export_format: str):
    """
    Downloads the transcript in the requested format (txt, srt, vtt, json).
    """
    job = job_manager.get_job(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    fmt = export_format.lower().lstrip(".")
    if fmt not in ["txt", "srt", "vtt", "json"]:
        raise HTTPException(status_code=400, detail="Invalid format. Supported: txt, srt, vtt, json")

    file_path_str = job.output_files.get(fmt)
    if not file_path_str or not Path(file_path_str).exists():
        raise HTTPException(status_code=404, detail=f"Export file for format '{fmt}' not found or not ready yet")

    media_types = {
        "txt": "text/plain",
        "srt": "application/x-subrip",
        "vtt": "text/vtt",
        "json": "application/json",
    }

    return FileResponse(
        path=file_path_str,
        media_type=media_types.get(fmt, "application/octet-stream"),
        filename=Path(file_path_str).name,
    )
