import asyncio
import time
import uuid
from dataclasses import dataclass, field
from enum import Enum
from pathlib import Path
from typing import Any, Dict, Optional

from app.config import settings
from app.core.audio import AudioProcessor
from app.core.downloader import MediaDownloader
from app.core.exporter import TranscriptExporter
from app.core.transcriber import WhisperTranscriber


class JobStatus(str, Enum):
    QUEUED = "queued"
    DOWNLOADING = "downloading"
    CONVERTING = "converting"
    TRANSCRIBING = "transcribing"
    COMPLETED = "completed"
    FAILED = "failed"


@dataclass
class TranscriptionJob:
    id: str
    status: JobStatus = JobStatus.QUEUED
    progress: int = 0
    source_type: str = "link"  # "link" or "upload"
    source_value: str = ""
    title: str = "Processing..."
    duration: float = 0.0
    language: Optional[str] = "id"
    model_name: str = "large-v3-turbo"
    result: Optional[Dict[str, Any]] = None
    output_files: Dict[str, str] = field(default_factory=dict)
    error: Optional[str] = None
    created_at: float = field(default_factory=time.time)
    completed_at: Optional[float] = None


class JobQueue:
    """Async Job Manager and Worker Queue for transcriptions."""

    def __init__(self):
        self.jobs: Dict[str, TranscriptionJob] = {}
        self.queue: asyncio.Queue = asyncio.Queue()
        self._worker_task: Optional[asyncio.Task] = None
        self._transcriber: Optional[WhisperTranscriber] = None

    def get_transcriber(self) -> WhisperTranscriber:
        if self._transcriber is None:
            self._transcriber = WhisperTranscriber(
                model_size_or_path=settings.WHISPER_MODEL,
                device=settings.WHISPER_DEVICE,
                compute_type=settings.WHISPER_COMPUTE_TYPE,
            )
        return self._transcriber

    async def start(self):
        if self._worker_task is None or self._worker_task.done():
            self._worker_task = asyncio.create_task(self._process_queue())

    async def stop(self):
        if self._worker_task and not self._worker_task.done():
            self._worker_task.cancel()

    async def create_job(
        self,
        source_type: str,
        source_value: str,
        language: Optional[str] = "id",
        model_name: Optional[str] = None,
    ) -> TranscriptionJob:
        job_id = str(uuid.uuid4())
        job = TranscriptionJob(
            id=job_id,
            source_type=source_type,
            source_value=source_value,
            language=language or settings.WHISPER_LANGUAGE,
            model_name=model_name or settings.WHISPER_MODEL,
        )
        self.jobs[job_id] = job
        await self.queue.put(job_id)
        return job

    def get_job(self, job_id: str) -> Optional[TranscriptionJob]:
        return self.jobs.get(job_id)

    def get_all_jobs(self) -> list[TranscriptionJob]:
        return sorted(self.jobs.values(), key=lambda j: j.created_at, reverse=True)

    def delete_job(self, job_id: str) -> bool:
        job = self.jobs.pop(job_id, None)
        if not job:
            return False
        for fpath in job.output_files.values():
            try:
                p = Path(fpath)
                if p.exists():
                    p.unlink()
            except Exception:
                pass
        return True

    async def _process_queue(self):
        while True:
            job_id = await self.queue.get()
            job = self.jobs.get(job_id)
            if not job:
                self.queue.task_done()
                continue

            try:
                await self._run_job(job)
            except Exception as e:
                job.status = JobStatus.FAILED
                job.error = str(e)
                job.completed_at = time.time()
            finally:
                self.queue.task_done()

    async def _run_job(self, job: TranscriptionJob):
        loop = asyncio.get_running_loop()
        temp_dir = settings.TEMP_DIR
        output_dir = settings.OUTPUT_DIR
        audio_wav: Path
        title = "Untitled"

        # Step 1: Ingestion
        if job.source_type == "link":
            job.status = JobStatus.DOWNLOADING
            job.progress = 15

            # Run blocking download in executor
            meta = await loop.run_in_executor(
                None,
                MediaDownloader.download_audio_stream,
                job.source_value,
                temp_dir,
                job.id,
            )
            audio_wav = meta["audio_path"]
            title = meta.get("title", "Audio Stream")
            job.title = title
            job.duration = meta.get("duration", 0.0)

        else:
            job.status = JobStatus.CONVERTING
            job.progress = 25
            local_file = Path(job.source_value)
            title = local_file.stem
            job.title = title

            if local_file.suffix.lower() == ".wav":
                audio_wav = local_file
            else:
                target_wav = temp_dir / f"{job.id}.wav"
                audio_wav = await loop.run_in_executor(
                    None,
                    AudioProcessor.convert_to_wav,
                    local_file,
                    target_wav,
                )

        # Step 2: Transcribing
        job.status = JobStatus.TRANSCRIBING
        job.progress = 50

        transcriber = self.get_transcriber()
        # Override model if requested
        if job.model_name and job.model_name != transcriber.model_size_or_path:
            transcriber = WhisperTranscriber(
                model_size_or_path=job.model_name,
                device=settings.WHISPER_DEVICE,
                compute_type=settings.WHISPER_COMPUTE_TYPE,
            )

        def on_transcribe_progress(pct: int):
            job.progress = pct

        result = await loop.run_in_executor(
            None,
            lambda: transcriber.transcribe(
                audio_wav,
                job.language,
                5,
                settings.USE_VAD,
                True,
                progress_callback=on_transcribe_progress,
            ),
        )

        job.progress = 85
        job.result = result

        # Step 3: Export outputs
        base_name = f"{job.id}_{''.join(c for c in title if c.isalnum() or c in ('-','_'))}"
        base_export = output_dir / base_name
        exports = TranscriptExporter.export_all(result, base_export)

        job.output_files = {fmt: str(path) for fmt, path in exports.items()}
        job.progress = 100
        job.status = JobStatus.COMPLETED
        job.completed_at = time.time()


# Global Singleton instance
job_manager = JobQueue()
