"use client";

import React from "react";
import {
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Trash2,
  FileText,
  ListOrdered,
  ChevronRight,
  Download,
  Copy,
  ExternalLink,
} from "lucide-react";
import { TranscriptionJob, JobStatus } from "../lib/types";
import { getDownloadUrl } from "../lib/api";

interface JobQueueListProps {
  jobs: TranscriptionJob[];
  selectedJobId: string | null;
  onSelectJob: (job: TranscriptionJob) => void;
  onDeleteJob: (jobId: string) => void;
}

export function JobQueueList({
  jobs,
  selectedJobId,
  onSelectJob,
  onDeleteJob,
}: JobQueueListProps) {
  if (jobs.length === 0) {
    return null;
  }

  const getStatusBadge = (status: JobStatus, progress: number) => {
    switch (status) {
      case "queued":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full">
            <Clock className="w-3 h-3 text-slate-500" /> Antrean ({progress}%)
          </span>
        );
      case "downloading":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full animate-pulse">
            <Loader2 className="w-3 h-3 animate-spin text-blue-600" /> Mengunduh Audio ({progress}%)
          </span>
        );
      case "converting":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
            <Loader2 className="w-3 h-3 animate-spin text-amber-600" /> Konversi WAV ({progress}%)
          </span>
        );
      case "transcribing":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-full">
            <Loader2 className="w-3 h-3 animate-spin text-indigo-600" /> AI Mentranskripsi ({progress}%)
          </span>
        );
      case "completed":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Selesai
          </span>
        );
      case "failed":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">
            <AlertCircle className="w-3 h-3 text-red-600" /> Gagal
          </span>
        );
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
          <span>Antrean & Riwayat Transkripsi</span>
          <span className="text-xs font-semibold px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full">
            {jobs.length} Tugas
          </span>
        </h3>
        <span className="text-xs text-slate-400">
          Klik pada tugas untuk melihat transkrip
        </span>
      </div>

      <div className="space-y-2">
        {jobs.map((job) => {
          const isSelected = selectedJobId === job.job_id;
          const isActive =
            job.status === "queued" ||
            job.status === "downloading" ||
            job.status === "converting" ||
            job.status === "transcribing";

          return (
            <div
              key={job.job_id}
              onClick={() => onSelectJob(job)}
              className={`border rounded-2xl p-4 transition cursor-pointer ${
                isSelected
                  ? "border-blue-500 bg-blue-50/20 shadow-xs ring-1 ring-blue-500"
                  : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60 shadow-2xs"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    {getStatusBadge(job.status, job.progress)}
                    <span className="text-xs text-slate-400 font-mono">
                      #{job.job_id.slice(0, 8)}
                    </span>
                  </div>

                  <h4 className="text-xs md:text-sm font-semibold text-slate-800 truncate">
                    {job.title || "Tugas Transkripsi"}
                  </h4>

                  {/* Progress bar for active jobs */}
                  {isActive && (
                    <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden mt-1.5">
                      <div
                        className="bg-blue-600 h-full rounded-full transition-all duration-300"
                        style={{ width: `${Math.max(job.progress, 5)}%` }}
                      />
                    </div>
                  )}

                  {/* Error display */}
                  {job.status === "failed" && job.error && (
                    <p className="text-[11px] text-red-600 truncate mt-1">
                      ⚠️ {job.error}
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                  {job.status === "completed" && (
                    <button
                      type="button"
                      onClick={() => onSelectJob(job)}
                      className={`px-2.5 py-1 text-xs font-semibold rounded-lg border transition flex items-center gap-1 ${
                        isSelected
                          ? "bg-blue-600 text-white border-blue-600"
                          : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>{isSelected ? "Sedang Dibuka" : "Buka"}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onDeleteJob(job.job_id)}
                    className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition"
                    title="Hapus tugas dari riwayat"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
