import logging
from pathlib import Path
from typing import Any, Dict, List, Optional

logger = logging.getLogger(__name__)

# Patch PyAV av.open if metadata_errors parameter is unsupported in installed PyAV version
try:
    import av
    if hasattr(av, "open"):
        _original_av_open = av.open

        def _safe_av_open(*args, **kwargs):
            kwargs.pop("metadata_errors", None)
            return _original_av_open(*args, **kwargs)

        av.open = _safe_av_open
except Exception as patch_err:
    logger.debug(f"PyAV patch skipped: {patch_err}")


class TranscriberError(Exception):
    """Custom exception for Transcriber errors."""
    pass


class WhisperTranscriber:
    """
    High-performance transcription engine powered by faster-whisper (CTranslate2).
    """

    def __init__(
        self,
        model_size_or_path: str = "large-v3-turbo",
        device: str = "cpu",
        compute_type: str = "int8",
        cpu_threads: int = 4,
    ):
        self.model_size_or_path = model_size_or_path
        self.device = device
        self.compute_type = compute_type
        self.cpu_threads = cpu_threads
        self._model = None

    def load_model(self):
        """Lazy load the Whisper model into memory."""
        if self._model is not None:
            return self._model

        try:
            from faster_whisper import WhisperModel

            logger.info(
                f"Loading faster-whisper model '{self.model_size_or_path}' "
                f"on device='{self.device}', compute_type='{self.compute_type}'..."
            )
            self._model = WhisperModel(
                self.model_size_or_path,
                device=self.device,
                compute_type=self.compute_type,
                cpu_threads=self.cpu_threads,
            )
            return self._model
        except ImportError:
            raise TranscriberError(
                "faster-whisper is not installed. Please install it using `pip install faster-whisper`."
            )
        except Exception as e:
            raise TranscriberError(f"Failed to initialize Whisper model: {str(e)}") from e

    def transcribe(
        self,
        audio_path: Path,
        language: Optional[str] = "id",
        beam_size: int = 5,
        use_vad: bool = True,
        word_timestamps: bool = True,
        progress_callback: Optional[Any] = None,
    ) -> Dict[str, Any]:
        """
        Transcribes a 16kHz mono WAV audio file into structured segments and text.
        """
        if not audio_path.exists():
            raise FileNotFoundError(f"Audio file not found: {audio_path}")

        model = self.load_model()

        vad_parameters = None
        if use_vad:
            vad_parameters = {
                "min_silence_duration_ms": 500,
                "speech_pad_ms": 200,
            }

        try:
            segments_gen, info = model.transcribe(
                str(audio_path),
                language=language if language and language.lower() != "auto" else None,
                beam_size=beam_size,
                vad_filter=use_vad,
                vad_parameters=vad_parameters,
                word_timestamps=word_timestamps,
            )

            segments_list: List[Dict[str, Any]] = []
            full_text_parts: List[str] = []

            for seg in segments_gen:
                text_clean = seg.text.strip()
                if not text_clean:
                    continue

                full_text_parts.append(text_clean)

                if progress_callback and hasattr(info, "duration") and info.duration > 0:
                    pct = min(95, 50 + int((seg.end / info.duration) * 45))
                    try:
                        progress_callback(pct)
                    except Exception:
                        pass

                words_data = []
                if word_timestamps and hasattr(seg, "words") and seg.words:
                    for w in seg.words:
                        words_data.append({
                            "word": w.word,
                            "start": round(w.start, 3),
                            "end": round(w.end, 3),
                            "probability": round(w.probability, 3) if hasattr(w, "probability") else 1.0,
                        })

                segments_list.append({
                    "id": seg.id,
                    "start": round(seg.start, 3),
                    "end": round(seg.end, 3),
                    "text": text_clean,
                    "avg_logprob": round(seg.avg_logprob, 3) if hasattr(seg, "avg_logprob") else 0.0,
                    "words": words_data,
                })

            full_transcript = " ".join(full_text_parts)

            return {
                "language": info.language,
                "language_probability": round(info.language_probability, 3) if hasattr(info, "language_probability") else 1.0,
                "duration": round(info.duration, 3) if hasattr(info, "duration") else 0.0,
                "text": full_transcript,
                "segments": segments_list,
            }

        except Exception as e:
            raise TranscriberError(f"Transcription process failed: {str(e)}") from e
