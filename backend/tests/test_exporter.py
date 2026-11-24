import json
import tempfile
import unittest
from pathlib import Path
from app.core.exporter import TranscriptExporter


class TestTranscriptExporter(unittest.TestCase):
    def setUp(self):
        self.mock_data = {
            "language": "id",
            "duration": 5.5,
            "text": "Halo dunia, ini adalah tes transkrip.",
            "segments": [
                {
                    "id": 0,
                    "start": 0.0,
                    "end": 2.5,
                    "text": "Halo dunia,",
                    "words": [
                        {"word": "Halo", "start": 0.0, "end": 0.8, "probability": 0.98},
                        {"word": "dunia,", "start": 0.9, "end": 2.5, "probability": 0.95},
                    ],
                },
                {
                    "id": 1,
                    "start": 2.6,
                    "end": 5.5,
                    "text": "ini adalah tes transkrip.",
                    "words": [
                        {"word": "ini", "start": 2.6, "end": 3.0, "probability": 0.99},
                        {"word": "adalah", "start": 3.1, "end": 3.7, "probability": 0.97},
                        {"word": "tes", "start": 3.8, "end": 4.2, "probability": 0.96},
                        {"word": "transkrip.", "start": 4.3, "end": 5.5, "probability": 0.99},
                    ],
                },
            ],
        }

    def test_to_txt(self):
        txt = TranscriptExporter.to_txt(self.mock_data)
        self.assertEqual(txt, "Halo dunia, ini adalah tes transkrip.")

    def test_to_srt(self):
        srt = TranscriptExporter.to_srt(self.mock_data)
        self.assertIn("00:00:00,000 --> 00:00:02,500", srt)
        self.assertIn("Halo dunia,", srt)
        self.assertIn("00:00:02,600 --> 00:00:05,500", srt)

    def test_to_vtt(self):
        vtt = TranscriptExporter.to_vtt(self.mock_data)
        self.assertTrue(vtt.startswith("WEBVTT"))
        self.assertIn("00:00:00.000 --> 00:00:02.500", vtt)

    def test_to_json(self):
        json_str = TranscriptExporter.to_json(self.mock_data)
        parsed = json.loads(json_str)
        self.assertEqual(parsed["language"], "id")
        self.assertEqual(len(parsed["segments"]), 2)

    def test_export_all(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            base_path = Path(tmpdir) / "sample_out"
            outputs = TranscriptExporter.export_all(self.mock_data, base_path)
            for fmt in ["txt", "srt", "vtt", "json"]:
                self.assertIn(fmt, outputs)
                self.assertTrue(outputs[fmt].exists())


if __name__ == "__main__":
    unittest.main()
