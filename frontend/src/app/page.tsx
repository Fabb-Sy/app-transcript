"use client";

import React, { useState, useEffect, useRef } from "react";
import { Link2, UploadCloud, Sparkles, ArrowRight, RotateCcw } from "lucide-react";
import { Header } from "../components/Header";
import { LinkInputTab } from "../components/LinkInputTab";
import { FileUploadTab } from "../components/FileUploadTab";
import { AdvancedOptions } from "../components/AdvancedOptions";
import { ProgressCard } from "../components/ProgressCard";
import { TranscriptViewer } from "../components/TranscriptViewer";
import {
  submitLinkTranscription,
  submitUploadTranscription,
  getJobStatus,
} from "../lib/api";
import { TranscriptionJob, TranscriptionOptions } from "../lib/types";

export default function Home() {
  const [activeTab, setActiveTab] = useState<"link" | "upload">("link");
  const [url, setUrl] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [options, setOptions] = useState<TranscriptionOptions>({
    model: "large-v3-turbo",
    language: "id",
    use_vad: true,
  });

  const [currentJob, setCurrentJob] = useState<TranscriptionJob | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorAlert, setErrorAlert] = useState<string | null>(null);

  const pollingRef = useRef<NodeJS.Timeout | null>(null);

  // Poll status while job is active
  useEffect(() => {
    if (!currentJob) return;

    const isActive =
      currentJob.status === "queued" ||
      currentJob.status === "downloading" ||
      currentJob.status === "converting" ||
      currentJob.status === "transcribing";

    if (isActive) {
      pollingRef.current = setTimeout(async () => {
        try {
          const updated = await getJobStatus(currentJob.job_id);
          setCurrentJob(updated);
        } catch (err: any) {
          console.error("Gagal polling status:", err);
        }
      }, 1500);
    }

    return () => {
      if (pollingRef.current) clearTimeout(pollingRef.current);
    };
  }, [currentJob]);

  const handleSubmit = async () => {
    setErrorAlert(null);
    setIsSubmitting(true);

    try {
      let job: TranscriptionJob;

      if (activeTab === "link") {
        if (!url.trim()) {
          setErrorAlert("Silakan masukkan tautan video sosial media terlebih dahulu.");
          setIsSubmitting(false);
          return;
        }
        job = await submitLinkTranscription(url.trim(), options);
      } else {
        if (!selectedFile) {
          setErrorAlert("Silakan pilih file video atau audio terlebih dahulu.");
          setIsSubmitting(false);
          return;
        }
        job = await submitUploadTranscription(selectedFile, options);
      }

      setCurrentJob(job);
    } catch (err: any) {
      setErrorAlert(err.message || "Gagal memulai tugas transkripsi");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setCurrentJob(null);
    setUrl("");
    setSelectedFile(null);
    setErrorAlert(null);
  };

  const isProcessing =
    isSubmitting ||
    Boolean(
      currentJob &&
        (currentJob.status === "queued" ||
          currentJob.status === "downloading" ||
          currentJob.status === "converting" ||
          currentJob.status === "transcribing")
    );

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 space-y-6">
        {/* Intro Hero */}
        <div className="text-center space-y-2">
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            Transkrip Video ke Teks Tanpa Batas
          </h2>
          <p className="text-sm text-slate-600 max-w-xl mx-auto">
            Dapatkan transkrip akurat dan file subtitle (.SRT / .VTT) dari link YouTube,
            TikTok, Instagram, Twitter/X, Facebook, atau file video lokal Anda.
          </p>
        </div>

        {/* Input Card Container */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
          {/* Tabs Selector */}
          <div className="flex bg-slate-100 p-1 rounded-2xl">
            <button
              type="button"
              onClick={() => setActiveTab("link")}
              disabled={isProcessing}
              className={`flex-1 py-2.5 px-4 rounded-xl text-xs md:text-sm font-semibold transition flex items-center justify-center gap-2 ${
                activeTab === "link"
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Link2 className="w-4 h-4" />
              Link Sosial Media (YT, IG, TikTok, X, FB)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("upload")}
              disabled={isProcessing}
              className={`flex-1 py-2.5 px-4 rounded-xl text-xs md:text-sm font-semibold transition flex items-center justify-center gap-2 ${
                activeTab === "upload"
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <UploadCloud className="w-4 h-4" />
              Upload Video / Audio (MP4, MKV, MP3)
            </button>
          </div>

          {/* Tab Panels */}
          {activeTab === "link" ? (
            <LinkInputTab
              url={url}
              setUrl={setUrl}
              isLoading={isProcessing}
              onSubmit={handleSubmit}
            />
          ) : (
            <FileUploadTab
              selectedFile={selectedFile}
              setSelectedFile={setSelectedFile}
              isLoading={isProcessing}
            />
          )}

          {/* Advanced Model & Language Options */}
          <AdvancedOptions
            options={options}
            setOptions={setOptions}
            disabled={isProcessing}
          />

          {/* Error Notification */}
          {errorAlert && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
              ⚠️ {errorAlert}
            </div>
          )}

          {/* Submit Action Button */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isProcessing}
              className="flex-1 py-3.5 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold text-sm shadow-sm transition flex items-center justify-center gap-2"
            >
              {isProcessing ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin" />
                  Sedang Memproses...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Mulai Transkripsi Otomatis
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {currentJob && (
              <button
                type="button"
                onClick={handleReset}
                disabled={isProcessing}
                className="py-3.5 px-4 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition text-sm font-medium"
                title="Reset dan transkrip file baru"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Live Progress Card */}
        {currentJob && <ProgressCard job={currentJob} />}

        {/* Completed Result View */}
        {currentJob && currentJob.status === "completed" && currentJob.result && (
          <TranscriptViewer
            jobId={currentJob.job_id}
            result={currentJob.result}
          />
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
