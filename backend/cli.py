#!/usr/bin/env python3
"""
CLI Tool for App Transcript
Supports URL inputs (YouTube, TikTok, Instagram, Twitter/X, Facebook) and local video/audio files.
"""

import argparse
import sys
import time
from pathlib import Path

from app.config import settings
from app.core.audio import AudioProcessor, AudioProcessorError
from app.core.downloader import MediaDownloader, MediaDownloaderError
from app.core.exporter import TranscriptExporter
from app.core.transcriber import WhisperTranscriber, TranscriberError


def main():
    parser = argparse.ArgumentParser(
        description="App Transcript - Fast, Efficient, and Precise Video/Audio Transcription"
    )
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument(
        "--link", "-l",
        type=str,
        help="Social media URL (YouTube, TikTok, Instagram, Twitter/X, Facebook)",
    )
    group.add_argument(
        "--file", "-f",
        type=str,
        help="Path to local media file (MP4, MKV, MOV, MP3, WAV, etc.)",
    )

    parser.add_argument(
        "--model", "-m",
        type=str,
        default=settings.WHISPER_MODEL,
        help="Whisper model (e.g. tiny, base, small, medium, large-v3-turbo). Default: %(default)s",
    )
    parser.add_argument(
        "--device", "-d",
        type=str,
        default=settings.WHISPER_DEVICE,
        choices=["cpu", "cuda"],
        help="Compute device (cpu or cuda). Default: %(default)s",
    )
    parser.add_argument(
        "--compute-type", "-c",
        type=str,
        default=settings.WHISPER_COMPUTE_TYPE,
        help="Compute precision type (int8, float16, float32). Default: %(default)s",
    )
    parser.add_argument(
        "--language", "-lang",
        type=str,
        default=settings.WHISPER_LANGUAGE,
        help="Transcription language ('id', 'en', or 'auto'). Default: %(default)s",
    )
    parser.add_argument(
        "--output-dir", "-o",
        type=str,
        default=str(settings.OUTPUT_DIR),
        help="Directory to save transcription files. Default: %(default)s",
    )
    parser.add_argument(
        "--no-vad",
        action="store_true",
        help="Disable Silero VAD silence filtering",
    )

    args = parser.parse_args()

    output_dir = Path(args.output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)
    temp_dir = settings.TEMP_DIR
    temp_dir.mkdir(parents=True, exist_ok=True)

    print("=" * 60)
    print("🚀 App Transcript - Starting Transcription Pipeline")
    print("=" * 60)

    start_time = time.time()
    audio_wav_path: Path
    title = "Unknown Audio"

    try:
        # Step 1: Ingestion
        if args.link:
            platform = MediaDownloader.identify_platform(args.link)
            print(f"📥 Input link detected from: {platform}")
            print(f"🔗 URL: {args.link}")
            print("⏳ Extracting audio stream directly...")

            meta = MediaDownloader.download_audio_stream(
                url=args.link,
                output_dir=temp_dir,
            )
            audio_wav_path = meta["audio_path"]
            title = meta.get("title", "Online_Audio")
            print(f"✅ Audio stream extracted: {audio_wav_path.name}")
            print(f"📌 Title: {title}")
            if meta.get("duration"):
                print(f"⏱ Duration: {meta['duration']:.1f}s")

        else:
            local_file = Path(args.file)
            if not local_file.exists():
                print(f"❌ Error: File not found: {local_file}")
                sys.exit(1)

            title = local_file.stem
            print(f"📁 Local file: {local_file}")

            if local_file.suffix.lower() == ".wav":
                audio_wav_path = local_file
            else:
                print("⏳ Converting media to 16kHz mono WAV...")
                audio_wav_path = AudioProcessor.convert_to_wav(
                    input_path=local_file,
                    output_path=temp_dir / f"{title}_16k.wav",
                )
                print(f"✅ Converted: {audio_wav_path.name}")

        # Step 2: Transcription Engine
        print("-" * 60)
        print(f"🧠 Loading ASR Engine: Model='{args.model}' | Device='{args.device}' | Type='{args.compute_type}'")
        transcriber = WhisperTranscriber(
            model_size_or_path=args.model,
            device=args.device,
            compute_type=args.compute_type,
        )

        use_vad = not args.no_vad
        print(f"🎙 Starting transcription (Language='{args.language}', VAD={use_vad})...")
        transcription_start = time.time()

        result = transcriber.transcribe(
            audio_path=audio_wav_path,
            language=args.language,
            use_vad=use_vad,
            word_timestamps=True,
        )

        transcription_duration = time.time() - transcription_start
        print(f"✅ Transcription finished in {transcription_duration:.2f}s")
        print(f"🌐 Detected Language: {result.get('language')} (confidence: {result.get('language_probability', 1.0) * 100:.1f}%)")

        # Step 3: Export outputs
        safe_title = "".join(c for c in title if c.isalnum() or c in ("-", "_")).strip() or "transcript"
        base_export = output_dir / safe_title
        exports = TranscriptExporter.export_all(result, base_export)

        print("-" * 60)
        print("💾 Files saved successfully:")
        for fmt, path in exports.items():
            print(f"   [{fmt.upper()}] {path}")

        print("=" * 60)
        print(f"🎉 All done in {time.time() - start_time:.2f}s!")
        print("=" * 60)

        # Print preview of text
        preview_text = result.get("text", "")
        if len(preview_text) > 300:
            preview_text = preview_text[:300] + "..."
        print(f"\n📝 Preview Transcript:\n{preview_text}\n")

    except (MediaDownloaderError, AudioProcessorError, TranscriberError, Exception) as e:
        print(f"\n❌ Pipeline failed: {str(e)}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
