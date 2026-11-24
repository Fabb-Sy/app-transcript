"use client";

import React, { useState } from "react";
import { Search, Clock, AlignLeft, ListOrdered, Globe } from "lucide-react";
import { TranscriptionResult } from "../lib/types";
import { ExportButtons } from "./ExportButtons";

interface TranscriptViewerProps {
  jobId: string;
  result: TranscriptionResult;
}

export function TranscriptViewer({ jobId, result }: TranscriptViewerProps) {
  const [viewMode, setViewMode] = useState<"segments" | "full">("segments");
  const [searchQuery, setSearchQuery] = useState("");

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 10);
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}.${ms}`;
  };

  const filteredSegments = result.segments.filter((seg) =>
    seg.text.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="border border-slate-200 rounded-2xl bg-white shadow-sm overflow-hidden">
      {/* Top Bar */}
      <div className="p-4 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-50/70">
        <div className="flex items-center space-x-3">
          <span className="inline-flex items-center space-x-1 text-xs bg-blue-50 text-blue-700 font-semibold px-2.5 py-1 rounded-lg border border-blue-200">
            <Globe className="w-3.5 h-3.5" />
            <span>Bahasa: {result.language.toUpperCase()}</span>
          </span>
          <span className="inline-flex items-center space-x-1 text-xs bg-slate-100 text-slate-700 font-medium px-2.5 py-1 rounded-lg border border-slate-200">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>Durasi: {result.duration.toFixed(1)}s</span>
          </span>
        </div>

        <ExportButtons jobId={jobId} transcriptText={result.text} />
      </div>

      {/* Filter and View Mode Toolbar */}
      <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-xs">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari kata dalam transkrip..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs">
          <button
            type="button"
            onClick={() => setViewMode("segments")}
            className={`px-3 py-1 rounded-md font-medium transition ${
              viewMode === "segments"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <span className="flex items-center gap-1.5">
              <ListOrdered className="w-3.5 h-3.5" /> Segmen & Waktu
            </span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("full")}
            className={`px-3 py-1 rounded-md font-medium transition ${
              viewMode === "full"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <span className="flex items-center gap-1.5">
              <AlignLeft className="w-3.5 h-3.5" /> Paragraf Penuh
            </span>
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="p-4 max-h-[500px] overflow-y-auto">
        {viewMode === "full" ? (
          <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line select-text">
            {result.text}
          </p>
        ) : (
          <div className="space-y-2">
            {filteredSegments.length === 0 ? (
              <p className="text-center py-8 text-xs text-slate-400">
                Tidak ada kata yang cocok dengan pencarian.
              </p>
            ) : (
              filteredSegments.map((seg) => (
                <div
                  key={seg.id}
                  className="group p-2.5 rounded-xl hover:bg-slate-50 transition border border-transparent hover:border-slate-200 flex items-start space-x-3 text-sm"
                >
                  <span className="font-mono text-xs text-blue-600 bg-blue-50/80 px-2 py-0.5 rounded shrink-0 select-none">
                    {formatTime(seg.start)}
                  </span>
                  <p className="text-slate-800 select-text leading-relaxed">
                    {seg.text}
                  </p>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
