import struct
import tempfile
import unittest
import wave
from pathlib import Path
from app.core.audio import AudioProcessor


class TestAudioProcessor(unittest.TestCase):
    def _create_dummy_wav(self, file_path: Path, duration_seconds: float = 2.0, sample_rate: int = 16000):
        num_samples = int(duration_seconds * sample_rate)
        with wave.open(str(file_path), "wb") as wf:
            wf.setnchannels(1)  # Mono
            wf.setsampwidth(2)  # 16-bit
            wf.setframerate(sample_rate)
            data = struct.pack(f"<{num_samples}h", *([0] * num_samples))
            wf.writeframes(data)

    def test_audio_duration_wave(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            wav_file = Path(tmpdir) / "dummy.wav"
            self._create_dummy_wav(wav_file, duration_seconds=3.0, sample_rate=16000)

            duration = AudioProcessor.get_wav_duration(wav_file)
            self.assertAlmostEqual(duration, 3.0, places=2)


if __name__ == "__main__":
    unittest.main()
