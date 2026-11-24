"use client";

import React from "react";
import { Loader2, Download, RefreshCw, AudioWaveform, CheckCircle2, AlertCircle } from "lucide-react";
import { JobStatus, TranscriptionJob } from "../lib/types";

interface ProgressCardProps {
  job: TranscriptionJob;
}

export function ProgressCard({ job }: ProgressCardProps) {
  const getStatusInfo = (status: JobStatus) => {
    switch (status) {
      case "queued":
        return {
          title: "Menunggu Antrean...",
          desc: "Tugas sedang dijadwalkan ke worker background",
          icon: <RefreshCw className="w-5 h-5 animate-spin text-blue-500" />,
        };
      case "downloading":
        return {
          title: "Mengunduh Stream Audio...",
          desc: "Menyerap audio murni tanpa video dari platform sosial media",
          icon: <Download className="w-5 h-5 animate-bounce text-blue-500" />,
        };
      case "converting":
        return {
          title: "Mengonversi Format Audio...",
          desc: "FFmpeg sedang standardisasi ke 16kHz Mono PCM WAV",
          icon: <AudioWaveform className="w-5 h-5 animate-pulse text-amber-500" />,
        };
      case "transcribing":
        return {
          title: "AI Sedang Mentranskripsi...",
          desc: "faster-whisper & Silero VAD sedang memproses ucapan ke teks",
          icon: <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />,
        };
      case "completed":
        return {
          title: "Transkripsi Selesai!",
          desc: "Hasil transkripsi dan subtitle siap diakses",
          icon: <CheckCircle2 className="w-5 h-5 text-emerald-500" />,
        };
      case "failed":
        return {
          title: "Proses Gagal",
          desc: job.error || "Terjadi kesalahan saat memproses audio",
          icon: <AlertCircle className="w-5 h-5 text-red-500" />,
        };
    }
  };

  const info = getStatusInfo(job.status);
  const isFailed = job.status === "failed";

  return (
    <div
      className={`border rounded-2xl p-6 bg-white shadow-sm transition ${
        isFailed ? "border-red-200 bg-red-50/20" : "border-blue-100"
      }`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
            {info.icon}
          </div>
          <div>
            <h3 className="font-semibold text-slate-800 text-sm">{info.title}</h3>
            <p className="text-xs text-slate-500 mt-0.5">{info.desc}</p>
          </div>
        </div>
        <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md">
          {job.progress}%
        </span>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
        <div
          className={`h-full transition-all duration-500 ease-out rounded-full ${
            isFailed
              ? "bg-red-500"
              : job.status === "completed"
              ? "bg-emerald-500"
              : "bg-blue-600"
          }`}
          style={{ width: `${Math.max(job.progress, 5)}%` }}
        />
      </div>

      {job.title && (
        <p className="text-xs text-slate-500 mt-3 truncate font-mono">
          File/Media: <span className="text-slate-700">{job.title}</span>
        </p>
      )}
    </div>
  );
}
