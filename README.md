# 🎙️ App Transcript

Sistem transkripsi audio/video otomatis yang **cepat**, **efisien**, **presisi**, dan **100% gratis / open-source (self-hosted)** tanpa ketergantungan API pihak ketiga berbayar.

Mendukung input berupa **link sosial media** (YouTube, TikTok, Instagram, Twitter/X, Facebook) maupun **upload file video/audio lokal** (MP4, MKV, MOV, MP3, WAV, dll).

---

## ✨ Fitur Utama

- 🔗 **Multi-Platform Link Ingestion**: Mendukung YouTube, TikTok, Instagram (Reels & Feed), Facebook (Watch & Reels), dan Twitter/X.
- ⚡ **Zero-Video Overhead**: Menggunakan `yt-dlp` stream extraction untuk langsung mengunduh stream audio murni tanpa mendownload video 4K/HD (menghemat 90% bandwidth & storage I/O).
- 🧠 **C++ Native Performance**: Ditenagai oleh `faster-whisper` (CTranslate2 C++ execution engine) yang **4x–6x lebih cepat** dari model Whisper standar dengan penghematan VRAM/RAM hingga 50%.
- 🎯 **Presisi Tinggi & Bahasa Indonesia**: Menggunakan model `large-v3-turbo` untuk akurasi maksimal terhadap bahasa Indonesia formal maupun bahasa percakapan (slang).
- 🤫 **Voice Activity Detection (Silero VAD)**: Memotong bagian hening (*silence*) dan musik latar secara otomatis untuk mencegah halusinasi teks dan mempercepat proses.
- 📝 **Multi-Format Export**: Menghasilkan file `.txt` (teks rapi), `.srt` (subtitle video), `.vtt` (web subtitle), dan `.json` (lengkap dengan timestamp per kata).
- 🔌 **Dual Interfaces**: Dapat digunakan langsung via **CLI** (terminal) atau sebagai **REST API** berbasis FastAPI untuk dihubungkan ke Frontend Web / Mobile App.
- 🐳 **Docker Ready**: Dilengkapi konfigurasi Docker & Docker Compose untuk deployment instan satu perintah (CPU maupun NVIDIA GPU).

---

## 🏗️ Arsitektur & Alur Kerja

```
[Link YT/IG/TT/FB/X] / [File MP4/Audio]
                  │
                  ▼
     [yt-dlp Stream Extractor]
                  │ (Stream Audio Murni)
                  ▼
      [FFmpeg Audio Converter] ──> 16kHz, 16-bit Mono PCM WAV
                  │
                  ▼
          [Silero VAD] ──────────> Memotong Hening & Musik
                  │
                  ▼
    [faster-whisper Engine] ────> Model: large-v3-turbo (int8 / float16)
                  │
                  ▼
   [Multi-Format Exporter] ─────> .TXT | .SRT | .VTT | .JSON
```

---

## 🚀 Panduan Instalasi & Penggunaan

### Persyaratan Sistem
- Python 3.10+
- [FFmpeg](https://ffmpeg.org/download.html) terinstal di sistem dan ada di PATH.

### 1. Instalasi Lokal (Native)

```bash
# Clone repository
git clone git@github.com:Fabb-Sy/app-transcript.git
cd app-transcript

# Buat virtual environment
python3 -m venv venv
source venv/bin/activate  # Di Linux/macOS
# atau: venv\Scripts\activate  # Di Windows

# Install dependensi
pip install -r requirements.txt

# Siapkan file konfigurasi
cp .env.example .env
```

---

### 2. Menjalankan via CLI (Command Line)

#### Transkrip dari Link Sosial Media:
```bash
# YouTube
python cli.py --link "https://www.youtube.com/watch?v=dQw4w9WgXcQ"

# TikTok
python cli.py --link "https://www.tiktok.com/@creator/video/123456789"

# Instagram Reel
python cli.py --link "https://www.instagram.com/reel/C123456/"

# Twitter/X
python cli.py --link "https://x.com/username/status/123456789"
```

#### Transkrip dari File Lokal (MP4, MKV, MP3, dll):
```bash
python cli.py --file "/path/ke/video_kamu.mp4"
```

#### Opsi Lanjutan CLI:
- `--model`: Pilih model (`tiny`, `base`, `small`, `medium`, `large-v3-turbo`). Default: `large-v3-turbo`.
- `--device`: `cpu` atau `cuda` (NVIDIA GPU). Default: `cpu`.
- `--compute-type`: `int8` (hemat RAM), `float16` (GPU), `float32`.
- `--language`: Kode bahasa (`id` untuk Indonesia, `en` untuk Inggris, `auto` untuk deteksi otomatis).
- `--output-dir`: Lokasi folder output (Default: `./storage/outputs`).

---

### 3. Menjalankan sebagai REST API Service

```bash
python app/main.py
# atau: uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

Akses dokumentasi interaktif Swagger UI di browser:
👉 **`http://localhost:8000/docs`**

#### Endpoint Utama:
- `POST /api/v1/transcribe/link` — Kirim URL YouTube, TikTok, IG, Twitter/X, FB.
- `POST /api/v1/transcribe/upload` — Upload file video/audio langsung (Multipart).
- `GET /api/v1/jobs/{job_id}` — Cek progress persentase dan hasil transkrip real-time.
- `GET /api/v1/jobs/{job_id}/download/{format}` — Download file hasil (`txt`, `srt`, `vtt`, `json`).

---

### 4. Menjalankan dengan Docker

```bash
# Jalankan container (CPU mode)
docker compose up -d

# Periksa status log
docker compose logs -f
```

---

## 🧪 Menjalankan Unit Tests

```bash
python3 -m unittest discover -s tests -p "test_*.py" -v
```

---

## 📊 Panduan Pemilihan Model Whisper

| Model | Ukuran Bobot | Kebutuhan VRAM / RAM | Kecepatan Relatif | Rekomendasi Penggunaan |
| :--- | :--- | :--- | :--- | :--- |
| `tiny` | ~75 MB | ~500 MB | ~10x | Pengujian kilat / IoT |
| `base` | ~140 MB | ~1 GB | ~7x | CPU kentang / testing |
| `small` | ~460 MB | ~2 GB | ~4x | CPU standar (Intel Core i3/i5) |
| `medium` | ~1.5 GB | ~4 GB | ~2x | Keseimbangan akurasi & resource |
| **`large-v3-turbo`** | **~1.6 GB** | **~4 GB - 6 GB** | **~4x (Turbo)** | **Pilihan Utama (Akurasi Maksimal + Cepat)** |

---

## 📄 Lisensi
Distributed under the MIT License.
