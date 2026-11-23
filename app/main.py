import asyncio
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import router as api_router
from app.config import settings
from app.worker.task_queue import job_manager


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Start background queue worker
    await job_manager.start()
    yield
    # Shutdown: Stop worker gracefully
    await job_manager.stop()


app = FastAPI(
    title="App Transcript API",
    description="High-Performance Audio/Video Transcription Service for Social Media & Video Files",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS middleware for Web Frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router)


@app.get("/")
async def root():
    return {
        "app": "App Transcript",
        "version": "1.0.0",
        "status": "online",
        "docs_url": "/docs",
        "supported_sources": [
            "YouTube",
            "TikTok",
            "Instagram",
            "Twitter/X",
            "Facebook",
            "Direct MP4/Audio Upload",
        ],
    }


@app.get("/health")
async def health_check():
    return {"status": "healthy"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host=settings.HOST, port=settings.PORT, reload=settings.DEBUG)
