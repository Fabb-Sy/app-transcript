"use client";

import React, { useState, useEffect, useRef } from "react";
import { Sparkles, ArrowRight, RotateCcw, AlertCircle, PlusCircle } from "lucide-react";
import { Header } from "../components/Header";
import { UnifiedInput } from "../components/UnifiedInput";
import { AdvancedOptions } from "../components/AdvancedOptions";
import { JobQueueList } from "../components/JobQueueList";
import { TranscriptViewer } from "../components/TranscriptViewer";
import {
  submitLinkTranscription,
  submitUploadTranscription,
  getJobStatus,
  fetchJobsList,
  deleteJob,
} from "../lib/api";
import { TranscriptionJob, TranscriptionOptions } from "../lib/types";

export default function Home() {
  const [url, setUrl] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [options, setOptions] = useState<TranscriptionOptions>({
    model: "large-v3-turbo",
    language: "id",
    use_vad: true,
  });

  const [jobs, setJobs] = useState<TranscriptionJob[]>([]);
  const [selectedJob, setSelectedJob] = useState<TranscriptionJob | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorAlert, setErrorAlert] = useState<string | null>(null);

  // Load existing jobs on mount
  useEffect(() => {
    async function loadInitialJobs() {
      try {
        const initialJobs = await fetchJobsList();
        if (initialJobs && initialJobs.length > 0) {
          setJobs(initialJobs);
          // If there is any completed job, auto select the first completed one
          const completed = initialJobs.find((j) => j.status === "completed");
          if (completed) {
            const detail = await getJobStatus(completed.job_id);
            setSelectedJob(detail);
          }
        }
      } catch (err) {
        console.error("Gagal memuat daftar job:", err);
      }
    }
    loadInitialJobs();
  }, []);

  // Polling loop for all active jobs
  useEffect(() => {
    const hasActiveJobs = jobs.some(
      (j) =>
        j.status === "queued" ||
        j.status === "downloading" ||
        j.status === "converting" ||
        j.status === "transcribing"
    );

    if (!hasActiveJobs) return;

    const timer = setInterval(async () => {
      try {
        const updatedJobs = await Promise.all(
          jobs.map(async (job) => {
            const isActive =
              job.status === "queued" ||
              job.status === "downloading" ||
              job.status === "converting" ||
              job.status === "transcribing";

            if (isActive) {
              const updated = await getJobStatus(job.job_id);
              // If this job just finished and nothing is selected, select it
              if (updated.status === "completed" && (!selectedJob || selectedJob.job_id === job.job_id)) {
                setSelectedJob(updated);
              }
              return updated;
            }
            return job;
          })
        );
        setJobs(updatedJobs);
      } catch (err) {
        console.error("Gagal polling job status:", err);
      }
    }, 1500);

    return () => clearInterval(timer);
  }, [jobs, selectedJob]);

  // Handle new job submission
  const handleSubmit = async () => {
    setErrorAlert(null);
    setIsSubmitting(true);

    try {
      let newJob: TranscriptionJob;

      if (url.trim()) {
        newJob = await submitLinkTranscription(url.trim(), options);
      } else if (selectedFile) {
        newJob = await submitUploadTranscription(selectedFile, options);
      } else {
        setErrorAlert(
          "Silakan masukkan tautan video sosial media atau pilih file video/audio terlebih dahulu."
        );
        setIsSubmitting(false);
        return;
      }

      // Add new job to beginning of jobs array
      setJobs((prev) => [newJob, ...prev]);

      // Reset input form immediately so user can add another job without waiting!
      setUrl("");
      setSelectedFile(null);
    } catch (err: any) {
      setErrorAlert(err.message || "Gagal memulai tugas transkripsi");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSelectJob = async (job: TranscriptionJob) => {
    if (job.status === "completed") {
      try {
        const detail = await getJobStatus(job.job_id);
        setSelectedJob(detail);
      } catch (err) {
        console.error("Gagal memuat detail job:", err);
      }
    }
  };

  const handleDeleteJob = async (jobId: string) => {
    try {
      await deleteJob(jobId);
      setJobs((prev) => prev.filter((j) => j.job_id !== jobId));
      if (selectedJob?.job_id === jobId) {
        setSelectedJob(null);
      }
    } catch (err) {
      console.error("Gagal menghapus job:", err);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 space-y-6">
        {/* Intro Hero */}
        <div className="text-center space-y-2">
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            Transkrip Video ke Teks Cepat & Presisi
          </h2>
          <p className="text-sm text-slate-600 max-w-xl mx-auto">
            Mendukung antrean banyak transkripsi sekaligus dari YouTube, TikTok,
            Instagram, Twitter/X, Facebook, atau file MP4 lokal.
          </p>
        </div>

        {/* Unified Input Card */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm space-y-5">
          <UnifiedInput
            url={url}
            setUrl={setUrl}
            selectedFile={selectedFile}
            setSelectedFile={setSelectedFile}
            onSubmit={handleSubmit}
            isSubmitting={isSubmitting}
          />

          {/* Advanced Model & Language Options */}
          <AdvancedOptions
            options={options}
            setOptions={setOptions}
            disabled={isSubmitting}
          />

          {/* Error Alert */}
          {errorAlert && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
              <span>{errorAlert}</span>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting || (!url.trim() && !selectedFile)}
            className="w-full py-3.5 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold text-sm shadow-sm transition flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <Sparkles className="w-4 h-4 animate-spin" />
                Mendaftarkan ke Antrean...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Mulai Transkripsi (Tambah ke Antrean)
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>

        {/* Multi-Job Queue & History List */}
        <JobQueueList
          jobs={jobs}
          selectedJobId={selectedJob?.job_id || null}
          onSelectJob={handleSelectJob}
          onDeleteJob={handleDeleteJob}
        />

        {/* Transcript Viewer for Selected Completed Job */}
        {selectedJob && selectedJob.status === "completed" && selectedJob.result && (
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-800">
              Hasil Transkripsi: <span className="text-blue-600">{selectedJob.title}</span>
            </h3>
            <TranscriptViewer
              jobId={selectedJob.job_id}
              result={selectedJob.result}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        <p>
          App Transcript • 100% Free & Open-Source ASR Engine powered by{" "}
          <strong>faster-whisper</strong>, <strong>yt-dlp</strong>, and{" "}
          <strong>FFmpeg</strong>.
        </p>
      </footer>
    </div>
  );
}
