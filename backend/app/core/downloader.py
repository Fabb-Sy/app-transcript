import logging
import re
import shutil
import subprocess
import uuid
from pathlib import Path
from typing import Any, Dict, Optional

from app.core.audio import AudioProcessor

logger = logging.getLogger(__name__)


class MediaDownloaderError(Exception):
    """Custom exception for MediaDownloader errors."""
    pass


class MediaDownloader:
    """
    Downloads audio directly from social media platforms (YouTube, TikTok,
    Instagram, Twitter/X, Facebook) without downloading large video files.
    """

    SUPPORTED_PLATFORMS = [
        "youtube",
        "youtu.be",
        "tiktok",
        "instagram",
        "twitter",
        "x.com",
        "facebook",
        "fb.watch",
    ]

    @classmethod
    def identify_platform(cls, url: str) -> str:
        """Identifies social media platform from URL string."""
        url_lower = url.lower()
        for p in cls.SUPPORTED_PLATFORMS:
            if p in url_lower:
                if p in ["x.com", "twitter"]:
                    return "Twitter/X"
                elif p in ["fb.watch", "facebook"]:
                    return "Facebook"
                elif p in ["youtu.be", "youtube"]:
                    return "YouTube"
                elif p == "tiktok":
                    return "TikTok"
                elif p == "instagram":
                    return "Instagram"
        return "Generic/Web"

    @classmethod
    def is_yt_dlp_available(cls) -> bool:
        """Checks if yt-dlp is available in PATH or python environment."""
        if shutil.which("yt-dlp") is not None:
            return True
        try:
            import yt_dlp
            return True
        except ImportError:
            return False

    @classmethod
    def download_audio_stream(
        cls,
        url: str,
        output_dir: Path,
        job_id: Optional[str] = None,
        cookies_path: Optional[Path] = None,
    ) -> Dict[str, Any]:
        """
        Downloads best audio stream directly and converts it to 16kHz mono WAV.
        Returns dict containing:
        - audio_path: Path
        - title: str
        - duration: float
        - uploader: str
        - platform: str
        """
        output_dir.mkdir(parents=True, exist_ok=True)
        job_id = job_id or str(uuid.uuid4())
        output_template = str(output_dir / f"{job_id}.%(ext)s")
        target_wav_path = output_dir / f"{job_id}.wav"

        platform = cls.identify_platform(url)

        # Try Python native module first if available
        python_err: Optional[Exception] = None
        try:
            import yt_dlp

            ffmpeg_loc = shutil.which("ffmpeg")
            if not ffmpeg_loc and Path("/home/fadhli/.local/bin/ffmpeg").exists():
                ffmpeg_loc = "/home/fadhli/.local/bin/ffmpeg"

            ydl_opts: Dict[str, Any] = {
                "format": "bestaudio/best",
                "outtmpl": output_template,
                "noplaylist": True,
                "quiet": True,
                "no_warnings": True,
                "retries": 3,
                "fragment_retries": 3,
                "postprocessors": [
                    {
                        "key": "FFmpegExtractAudio",
                        "preferredcodec": "wav",
                    }
                ],
                "postprocessor_args": [
                    "-ar", "16000",
                    "-ac", "1",
                ],
            }

            if ffmpeg_loc:
                ydl_opts["ffmpeg_location"] = str(Path(ffmpeg_loc).parent)

            if cookies_path and cookies_path.exists():
                ydl_opts["cookiefile"] = str(cookies_path)

            with yt_dlp.YoutubeDL(ydl_opts) as ydl:
                info = ydl.extract_info(url, download=True)
                title = info.get("title", "Untitled Audio")
                duration = float(info.get("duration", 0) or 0.0)
                uploader = info.get("uploader", "Unknown Creator")

                if not target_wav_path.exists():
                    for file in output_dir.glob(f"{job_id}.*"):
                        if file.suffix.lower() == ".wav":
                            target_wav_path = file
                            break
                        elif file.suffix.lower() not in (".part", ".ytdl"):
                            target_wav_path = AudioProcessor.convert_to_wav(file, target_wav_path)
                            break

                if not target_wav_path.exists():
                    raise MediaDownloaderError(f"Audio extraction did not produce {target_wav_path.name}")

                return {
                    "audio_path": target_wav_path,
                    "title": title,
                    "duration": duration,
                    "uploader": uploader,
                    "platform": platform,
                    "url": url,
                }

        except ImportError:
            pass
        except Exception as e:
            python_err = e
            logger.warning(f"yt_dlp Python module failed ({e}), trying CLI fallback...")

        # Fallback to CLI command
        yt_dlp_bin = shutil.which("yt-dlp")
        if not yt_dlp_bin and Path("/home/fadhli/.local/bin/yt-dlp").exists():
            yt_dlp_bin = "/home/fadhli/.local/bin/yt-dlp"

        if not yt_dlp_bin:
            if python_err:
                raise MediaDownloaderError(f"Audio download failed: {python_err}") from python_err
            raise MediaDownloaderError(
                "Neither yt-dlp python package nor yt-dlp executable found. "
                "Please install yt-dlp via `pip install yt-dlp`."
            )

        cmd = [
            yt_dlp_bin,
            "--no-playlist",
            "--no-simulate",
            "--retries", "3",
            "--extract-audio",
            "--audio-format", "wav",
            "--postprocessor-args", "ffmpeg:-ar 16000 -ac 1",
            "--output", output_template,
            "--print", "%(title)s||%(duration)s||%(uploader)s",
            url,
        ]

        if cookies_path and cookies_path.exists():
            cmd.extend(["--cookies", str(cookies_path)])

        try:
            res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, check=True)
            output_lines = res.stdout.strip().split("\n")
            meta_line = output_lines[-1] if output_lines else "||"
            parts = meta_line.split("||")
            title = parts[0] if len(parts) > 0 else "Untitled Audio"
            try:
                duration = float(parts[1]) if len(parts) > 1 and parts[1] != "NA" else 0.0
            except ValueError:
                duration = 0.0
            uploader = parts[2] if len(parts) > 2 else "Unknown Creator"

            if not target_wav_path.exists():
                for file in output_dir.glob(f"{job_id}.*"):
                    if file.suffix.lower() == ".wav":
                        target_wav_path = file
                        break
                    elif file.suffix.lower() not in (".part", ".ytdl"):
                        target_wav_path = AudioProcessor.convert_to_wav(file, target_wav_path)
                        break

            if not target_wav_path.exists():
                raise MediaDownloaderError(
                    f"yt-dlp completed but audio file was not created at {target_wav_path}. "
                    + (f"Python error: {python_err}" if python_err else "")
                )

            return {
                "audio_path": target_wav_path,
                "title": title,
                "duration": duration,
                "uploader": uploader,
                "platform": platform,
                "url": url,
            }
        except subprocess.CalledProcessError as e:
            raise MediaDownloaderError(f"yt-dlp execution failed: {e.stderr}") from e
