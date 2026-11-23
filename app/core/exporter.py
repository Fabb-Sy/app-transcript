import json
from pathlib import Path
from typing import Any, Dict, List


class TranscriptExporter:
    """Exports structured transcript data into TXT, SRT, VTT, and JSON formats."""

    @staticmethod
    def _format_timestamp_srt(seconds: float) -> str:
        """Converts float seconds to SRT timestamp: HH:MM:SS,mmm"""
        millis = int(round(seconds * 1000))
        hrs = millis // 3600000
        millis %= 3600000
        mins = millis // 60000
        millis %= 60000
        secs = millis // 1000
        millis %= 1000
        return f"{hrs:02d}:{mins:02d}:{secs:02d},{millis:03d}"

    @staticmethod
    def _format_timestamp_vtt(seconds: float) -> str:
        """Converts float seconds to WebVTT timestamp: HH:MM:SS.mmm"""
        millis = int(round(seconds * 1000))
        hrs = millis // 3600000
        millis %= 3600000
        mins = millis // 60000
        millis %= 60000
        secs = millis // 1000
        millis %= 1000
        return f"{hrs:02d}:{mins:02d}:{secs:02d}.{millis:03d}"

    @classmethod
    def to_txt(cls, data: Dict[str, Any]) -> str:
        """Exports transcript as formatted plain text."""
        return data.get("text", "").strip()

    @classmethod
    def to_srt(cls, data: Dict[str, Any]) -> str:
        """Exports transcript as standard SubRip (.srt) subtitle."""
        segments: List[Dict[str, Any]] = data.get("segments", [])
        lines = []

        for idx, seg in enumerate(segments, start=1):
            start_str = cls._format_timestamp_srt(seg.get("start", 0.0))
            end_str = cls._format_timestamp_srt(seg.get("end", 0.0))
            text = seg.get("text", "").strip()

            lines.append(str(idx))
            lines.append(f"{start_str} --> {end_str}")
            lines.append(text)
            lines.append("")

        return "\n".join(lines).strip()

    @classmethod
    def to_vtt(cls, data: Dict[str, Any]) -> str:
        """Exports transcript as WebVTT (.vtt) subtitle."""
        segments: List[Dict[str, Any]] = data.get("segments", [])
        lines = ["WEBVTT", ""]

        for idx, seg in enumerate(segments, start=1):
            start_str = cls._format_timestamp_vtt(seg.get("start", 0.0))
            end_str = cls._format_timestamp_vtt(seg.get("end", 0.0))
            text = seg.get("text", "").strip()

            lines.append(str(idx))
            lines.append(f"{start_str} --> {end_str}")
            lines.append(text)
            lines.append("")

        return "\n".join(lines).strip()

    @classmethod
    def to_json(cls, data: Dict[str, Any], indent: int = 2) -> str:
        """Exports full metadata and word-level timestamps as formatted JSON."""
        return json.dumps(data, indent=indent, ensure_ascii=False)

    @classmethod
    def export_all(cls, data: Dict[str, Any], base_path: Path) -> Dict[str, Path]:
        """
        Saves all 4 export formats (txt, srt, vtt, json) alongside the base_path.
        Returns a dictionary mapping format names to their created file paths.
        """
        base_path.parent.mkdir(parents=True, exist_ok=True)
        results = {}

        txt_file = base_path.with_suffix(".txt")
        txt_file.write_text(cls.to_txt(data), encoding="utf-8")
        results["txt"] = txt_file

        srt_file = base_path.with_suffix(".srt")
        srt_file.write_text(cls.to_srt(data), encoding="utf-8")
        results["srt"] = srt_file

        vtt_file = base_path.with_suffix(".vtt")
        vtt_file.write_text(cls.to_vtt(data), encoding="utf-8")
        results["vtt"] = vtt_file

        json_file = base_path.with_suffix(".json")
        json_file.write_text(cls.to_json(data), encoding="utf-8")
        results["json"] = json_file

        return results
