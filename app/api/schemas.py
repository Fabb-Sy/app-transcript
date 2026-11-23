from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class LinkTranscriptionRequest(BaseModel):
    url: str = Field(..., description="Link from YouTube, TikTok, Instagram, Twitter/X, Facebook")
    language: Optional[str] = Field("id", description="Language code (e.g. 'id', 'en', 'auto')")
    model: Optional[str] = Field("large-v3-turbo", description="Whisper model name")


class TranscriptionJobResponse(BaseModel):
    job_id: str
    status: str
    progress: int
    title: str
    duration: float
    error: Optional[str] = None
    created_at: float


class TranscriptionDetailResponse(TranscriptionJobResponse):
    result: Optional[Dict[str, Any]] = None
    output_files: Dict[str, str] = Field(default_factory=dict)
