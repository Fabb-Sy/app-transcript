import os
import shutil
import subprocess
import wave
from pathlib import Path
from typing import Optional, Tuple


class AudioProcessorError(Exception):
    """Custom exception for AudioProcessor errors."""
    pass


class AudioProcessor:
    """Handles audio conversion, normalization, and inspection."""

    @staticmethod
    def is_ffmpeg_available() -> bool:
        """Checks if ffmpeg binary exists in PATH."""
        return shutil.which("ffmpeg") is not None

    @staticmethod
    def is_ffprobe_available() -> bool:
        """Checks if ffprobe binary exists in PATH."""
        return shutil.which("ffprobe") is not None

    @classmethod
    def convert_to_wav(
        cls,
        input_path: Path,
        output_path: Optional[Path] = None,
        sample_rate: int = 16000,
        channels: int = 1,
    ) -> Path:
        """
        Converts any media file (MP4, MKV, MOV, MP3, etc.) to 16kHz mono WAV format.
        This format is optimal for Whisper and VAD models.
        """
        if not input_path.exists():
            raise FileNotFoundError(f"Input file not found: {input_path}")

        if output_path is None:
            output_path = input_path.with_suffix(".wav")

        if not cls.is_ffmpeg_available():
            raise AudioProcessorError(
                "FFmpeg is not installed or not found in system PATH. "
                "Please install FFmpeg to process media files."
            )

        cmd = [
            "ffmpeg",
            "-y",  # Overwrite output
            "-i", str(input_path),
            "-vn",  # Disable video stream
            "-acodec", "pcm_s16le",  # 16-bit PCM
            "-ar", str(sample_rate),  # Sample rate (default 16000 Hz)
            "-ac", str(channels),  # Channels (default mono = 1)
            str(output_path),
        ]

        try:
            result = subprocess.run(
                cmd,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True,
                check=True,
            )
            return output_path
        except subprocess.CalledProcessError as e:
            raise AudioProcessorError(f"FFmpeg conversion failed: {e.stderr}") from e

    @staticmethod
    def get_wav_duration(wav_path: Path) -> float:
        """Returns the duration of a standard WAV file in seconds using standard library wave."""
        try:
            with wave.open(str(wav_path), "rb") as wf:
                frames = wf.getnframes()
                rate = wf.getframerate()
                if rate == 0:
                    return 0.0
                return frames / float(rate)
        except Exception as e:
            return 0.0

    @classmethod
    def get_duration(cls, media_path: Path) -> float:
        """Attempts to get duration via ffprobe or wave."""
        if media_path.suffix.lower() == ".wav":
            dur = cls.get_wav_duration(media_path)
            if dur > 0:
                return dur

        if cls.is_ffprobe_available():
            cmd = [
                "ffprobe",
                "-v", "error",
                "-show_entries", "format=duration",
                "-of", "default=noprint_wrappers=1:nokey=1",
                str(media_path),
            ]
            try:
                out = subprocess.check_output(cmd, stderr=subprocess.DEVNULL, text=True).strip()
                return float(out)
            except Exception:
                pass

        return 0.0
