import os
from pathlib import Path
from typing import Optional

try:
    from pydantic_settings import BaseSettings
    from pydantic import Field

    class Settings(BaseSettings):
        HOST: str = "0.0.0.0"
        PORT: int = 8000
        DEBUG: bool = False

        STORAGE_DIR: Path = Path("./storage")
        TEMP_DIR: Path = Path("./storage/temp")
        OUTPUT_DIR: Path = Path("./storage/outputs")

        WHISPER_MODEL: str = "large-v3-turbo"
        WHISPER_DEVICE: str = "cpu"
        WHISPER_COMPUTE_TYPE: str = "int8"
        WHISPER_LANGUAGE: Optional[str] = "id"

        USE_VAD: bool = True
        MAX_UPLOAD_SIZE_MB: int = 500

        class Config:
            env_file = ".env"
            env_file_encoding = "utf-8"
            extra = "ignore"

    settings = Settings()

except ImportError:
    # Lightweight fallback when running without pydantic-settings
    class FallbackSettings:
        def __init__(self):
            self.HOST = os.getenv("HOST", "0.0.0.0")
            self.PORT = int(os.getenv("PORT", "8000"))
            self.DEBUG = os.getenv("DEBUG", "False").lower() in ("true", "1")

            self.STORAGE_DIR = Path(os.getenv("STORAGE_DIR", "./storage"))
            self.TEMP_DIR = Path(os.getenv("TEMP_DIR", "./storage/temp"))
            self.OUTPUT_DIR = Path(os.getenv("OUTPUT_DIR", "./storage/outputs"))

            self.WHISPER_MODEL = os.getenv("WHISPER_MODEL", "large-v3-turbo")
            self.WHISPER_DEVICE = os.getenv("WHISPER_DEVICE", "cpu")
            self.WHISPER_COMPUTE_TYPE = os.getenv("WHISPER_COMPUTE_TYPE", "int8")
            self.WHISPER_LANGUAGE = os.getenv("WHISPER_LANGUAGE", "id")

            self.USE_VAD = os.getenv("USE_VAD", "True").lower() in ("true", "1")
            self.MAX_UPLOAD_SIZE_MB = int(os.getenv("MAX_UPLOAD_SIZE_MB", "500"))

    settings = FallbackSettings()

# Ensure required directories exist
settings.STORAGE_DIR.mkdir(parents=True, exist_ok=True)
settings.TEMP_DIR.mkdir(parents=True, exist_ok=True)
settings.OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
