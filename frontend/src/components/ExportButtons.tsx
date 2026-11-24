"use client";

import React, { useState } from "react";
import { Download, Copy, Check, FileText, Subtitles, Code2 } from "lucide-react";
import { getDownloadUrl } from "../lib/api";

interface ExportButtonsProps {
  jobId: string;
  transcriptText: string;
}

export function ExportButtons({ jobId, transcriptText }: ExportButtonsProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(transcriptText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Gagal menyalin teks:", err);
    }
  };

  const formats = [
    { key: "txt", label: "Teks (.TXT)", icon: FileText, color: "text-slate-600 hover:text-slate-900" },
    { key: "srt", label: "Subtitle (.SRT)", icon: Subtitles, color: "text-blue-600 hover:text-blue-700" },
    { key: "vtt", label: "WebVTT (.VTT)", icon: Subtitles, color: "text-indigo-600 hover:text-indigo-700" },
    { key: "json", label: "Metadata (.JSON)", icon: Code2, color: "text-emerald-600 hover:text-emerald-700" },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 transition shadow-sm"
      >
        {copied ? (
          <>
            <Check className="w-3.5 h-3.5 text-emerald-600" />
            <span className="text-emerald-700">Tersalin!</span>
          </>
        ) : (
          <>
            <Copy className="w-3.5 h-3.5 text-slate-500" />
            <span>Salin Teks</span>
          </>
        )}
      </button>

      {formats.map((fmt) => (
        <a
          key={fmt.key}
          href={getDownloadUrl(jobId, fmt.key)}
          download
          className="inline-flex items-center space-x-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition shadow-sm"
        >
          <Download className="w-3.5 h-3.5 text-slate-400" />
          <span>{fmt.label}</span>
        </a>
      ))}
    </div>
  );
}
