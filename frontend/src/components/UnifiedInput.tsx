"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  Link2,
  UploadCloud,
  FileVideo,
  X,
  Sparkles,
  ArrowRight,
  Youtube,
  Instagram,
  CheckCircle2,
} from "lucide-react";
import { SupportedPlatform } from "../lib/types";

interface UnifiedInputProps {
  url: string;
  setUrl: (url: string) => void;
  selectedFile: File | null;
  setSelectedFile: (file: File | null) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
}

export function UnifiedInput({
  url,
  setUrl,
  selectedFile,
  setSelectedFile,
  onSubmit,
  isSubmitting,
}: UnifiedInputProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Auto detect social media platform
  const detectedPlatform = useMemo<SupportedPlatform>(() => {
    const val = url.toLowerCase();
    if (val.includes("youtube.com") || val.includes("youtu.be")) return "YouTube";
    if (val.includes("tiktok.com")) return "TikTok";
    if (val.includes("instagram.com")) return "Instagram";
    if (val.includes("twitter.com") || val.includes("x.com")) return "Twitter/X";
    if (val.includes("facebook.com") || val.includes("fb.watch")) return "Facebook";
    return "Generic";
  }, [url]);

  const platformBadge = useMemo(() => {
    switch (detectedPlatform) {
      case "YouTube":
        return { label: "YouTube", color: "bg-red-50 text-red-600 border-red-200" };
      case "TikTok":
        return { label: "TikTok", color: "bg-stone-900 text-white border-stone-800" };
      case "Instagram":
        return { label: "Instagram", color: "bg-pink-50 text-pink-600 border-pink-200" };
      case "Twitter/X":
        return { label: "Twitter / X", color: "bg-slate-900 text-white border-slate-800" };
      case "Facebook":
        return { label: "Facebook", color: "bg-blue-50 text-blue-600 border-blue-200" };
      default:
        return null;
    }
  }, [detectedPlatform]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!isSubmitting) setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (isSubmitting) return;

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setSelectedFile(e.dataTransfer.files[0]);
      setUrl(""); // Clear link if file is dropped
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      setUrl(""); // Clear link if file is selected
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const hasInput = Boolean(url.trim() || selectedFile);

  return (
    <div className="space-y-5">
      {/* SECTION 1: Social Media Link Input */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <Link2 className="w-4 h-4 text-blue-600" /> Opsi 1: Tautan Video Sosial Media
          </span>
          <span className="text-[11px] font-normal text-slate-400">
            YouTube, TikTok, IG, Twitter/X, FB
          </span>
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Link2 className="w-5 h-5" />
          </div>
          <input
            type="url"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              if (e.target.value && selectedFile) {
                setSelectedFile(null); // Clear file if user types a URL
              }
            }}
            disabled={isSubmitting}
            placeholder="Tempel link video di sini (contoh: https://www.youtube.com/watch?v=...)"
            className="w-full pl-11 pr-28 py-3 bg-white border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-800 disabled:bg-slate-50 transition shadow-xs"
          />
          {platformBadge && (
            <div className="absolute inset-y-0 right-2 flex items-center">
              <span
                className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${platformBadge.color}`}
              >
                {platformBadge.label}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* DIVIDER: ATAU */}
      <div className="relative flex items-center justify-center">
        <div className="border-t border-slate-200 w-full" />
        <span className="bg-white px-3 text-xs font-semibold uppercase tracking-wider text-slate-400 shrink-0">
          ATAU
        </span>
        <div className="border-t border-slate-200 w-full" />
      </div>

      {/* SECTION 2: Direct File Upload */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <UploadCloud className="w-4 h-4 text-indigo-600" /> Opsi 2: Unggah File Video / Audio
          </span>
          <span className="text-[11px] font-normal text-slate-400">
            MP4, MKV, MOV, MP3, WAV (Maks. 500 MB)
          </span>
        </label>

        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="video/mp4,video/x-matroska,video/quicktime,video/webm,audio/*,.mp4,.mkv,.mov,.webm,.mp3,.wav,.m4a"
          className="hidden"
          disabled={isSubmitting}
        />

        {!selectedFile ? (
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => !isSubmitting && fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition ${
              isDragging
                ? "border-blue-500 bg-blue-50/50"
                : "border-slate-300 hover:border-blue-400 bg-slate-50/60 hover:bg-white"
            }`}
          >
            <div className="flex flex-col items-center justify-center space-y-2">
              <div className="p-2.5 bg-blue-100 text-blue-600 rounded-full">
                <UploadCloud className="w-6 h-6" />
              </div>
              <p className="text-xs font-semibold text-slate-800">
                Klik untuk Memilih File atau Tarik File ke Sini
              </p>
              <p className="text-[11px] text-slate-500">
                Mendukung file video (MP4, MKV, MOV) dan file audio (MP3, WAV, M4A)
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-blue-50/40 border border-blue-200 rounded-xl p-3.5 flex items-center justify-between shadow-xs">
            <div className="flex items-center space-x-3 overflow-hidden">
              <div className="p-2 bg-blue-600 text-white rounded-lg shrink-0">
                <FileVideo className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-800 truncate">
                  {selectedFile.name}
                </p>
                <p className="text-[11px] text-slate-500">
                  {formatFileSize(selectedFile.size)} • Siap diproses
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedFile(null)}
              disabled={isSubmitting}
              className="p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition"
              title="Batalkan pilihan file"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
