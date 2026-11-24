# 🎙️ App Transcript (Monorepo)

Sistem transkripsi audio/video otomatis yang **cepat**, **efisien**, **presisi**, dan **100% gratis / open-source (self-hosted)** tanpa ketergantungan API pihak ketiga berbayar.

Dikelola dengan arsitektur **Monorepo** yang memisahkan antarmuka pengguna modern (**Frontend**) dan mesin inferensi AI (**Backend**).

---

## 🌟 Fitur Unggulan

- 🔗 **Multi-Platform Link Ingestion**: Otomatis mendownload audio dari **YouTube**, **TikTok**, **Instagram (Reels & Feed)**, **Facebook (Watch & Reels)**, dan **Twitter/X**.
- ⚡ **Stream-Only Audio Extraction**: Menggunakan `yt-dlp` stream extraction untuk langsung mengunduh stream audio murni tanpa mendownload video resolusi tinggi (menghemat bandwidth & storage I/O hingga 90%).
- 🧠 **C++ Native Performance**: Ditenagai oleh `faster-whisper` (CTranslate2) yang **4x–6x lebih cepat** dari model Whisper standar dengan penghematan VRAM/RAM hingga 50%.
- 🎯 **Presisi Tinggi Bahasa Indonesia**: Menggunakan model `large-v3-turbo` untuk akurasi maksimal terhadap percakapan formal maupun santai (slang).
- 🤫 **Silero VAD**: Memotong bagian hening (*silence*) dan musik latar secara otomatis untuk mencegah halusinasi teks dan mempercepat proses.
- 🎨 **Modern Web UI**: Dashboard interaktif berbasis **Next.js (App Router)** & **Tailwind CSS** dengan deteksi logo platform otomatis, drag-and-drop file upload, live progress bar, serta transkrip interaktif.
- 📝 **Multi-Format Export**: Menghasilkan dan mengunduh file `.txt` (teks rapi), `.srt` (subtitle video), `.vtt` (web subtitle), dan `.json` (lengkap dengan timestamp per kata).
- 🐳 **Docker-Ready**: Orchestrasi satu komando dengan Docker Compose untuk Backend (:8000) dan Frontend (:3000).

---

## 🏗️ Struktur Monorepo

```
app-transcript/
├── backend/                  # [Python FastAPI & AI Inference Engine]
│   ├── app/
│   │   ├── api/              # Endpoint REST API (/transcribe/link, /upload, /jobs)
│   │   ├── core/             # yt-dlp, FFmpeg, faster-whisper, exporter
│   │   ├── worker/           # Background Task Queue
│   │   ├── config.py
│   │   └── main.py
│   ├── tests/                # Unit tests
│   ├── cli.py                # Standalone CLI runner
│   ├── requirements.txt      # Dependensi Python
│   ├── Dockerfile            # Container backend
│   └── Dockerfile.gpu        # Container backend (NVIDIA GPU CUDA 12)
│
├── frontend/                 # [Next.js Web UI & Dashboard]
│   ├── src/
│   │   ├── app/              # App router & layout
│   │   ├── components/       # LinkInputTab, FileUploadTab, ProgressCard, TranscriptViewer
│   │   └── lib/              # API Client & TypeScript types
│   ├── package.json
│   └── Dockerfile            # Multi-stage production container
│
├── storage/                  # Shared storage volume (audio & transkrip)
├── docker-compose.yml        # Orchestration Frontend + Backend
└── README.md
```

---

## 🚀 Panduan Menjalankan

### Cara 1: Menggunakan Docker Compose (Paling Mudah)

Jalankan kedua service (Backend & Frontend) dengan satu perintah:

```bash
docker compose up -d
```

- **Frontend Web UI**: Buka di browser 👉 `http://localhost:3000`
- **Backend API & Swagger Docs**: Buka di browser 👉 `http://localhost:8000/docs`

---

### Cara 2: Menjalankan Secara Manual (Development Mode)

#### 1. Menjalankan Backend (Python):
```bash
cd backend

# Buat virtual environment
python3 -m venv venv
source venv/bin/activate  # Di Linux/macOS
# atau: venv\Scripts\activate  # Di Windows

# Install dependensi
pip install -r requirements.txt

# Jalankan server
python app/main.py
# Server berjalan di http://localhost:8000
```

#### 2. Menjalankan Frontend (Next.js):
Buka terminal baru:
```bash
cd frontend

# Install package Node.js
npm install

# Jalankan server development
npm run dev
# Web UI berjalan di http://localhost:3000
```

---

### 3. Menggunakan CLI (Command Line Interface)

Anda juga dapat menjalankan transkripsi langsung dari terminal tanpa membuka web browser:

```bash
cd backend

# Dari link sosial media
python cli.py --link "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
python cli.py --link "https://www.tiktok.com/@creator/video/123456789"
python cli.py --link "https://www.instagram.com/reel/C123456/"

# Dari file video/audio lokal (MP4, MKV, MP3)
python cli.py --file "/path/ke/video_kamu.mp4"
```

---

## 🧪 Menjalankan Unit Tests

```bash
cd backend
python3 -m unittest discover -s tests -p "test_*.py" -v
```

---

## 📊 Benchmark Model Whisper

| Model | Ukuran Bobot | Kebutuhan VRAM / RAM | Kecepatan Relatif | Rekomendasi Penggunaan |
| :--- | :--- | :--- | :--- | :--- |
| `tiny` | ~75 MB | ~500 MB | ~10x | Pengujian kilat / IoT |
| `base` | ~140 MB | ~1 GB | ~7x | CPU standar / testing |
| `small` | ~460 MB | ~2 GB | ~4x | Laptop umum (RAM 4-8 GB) |
| `medium` | ~1.5 GB | ~4 GB | ~2x | Keseimbangan akurasi & resource |
| **`large-v3-turbo`** | **~1.6 GB** | **~4 GB - 6 GB** | **~4x (Turbo)** | **Pilihan Utama (Akurasi Maksimal + Cepat)** |

---

## 📄 Lisensi
Distributed under the MIT License.
