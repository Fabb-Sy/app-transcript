"use client";

import React, { useState } from "react";
import { SlidersHorizontal, ChevronDown, ChevronUp, Zap, ShieldCheck } from "lucide-react";
import { TranscriptionOptions } from "../lib/types";

interface AdvancedOptionsProps {
  options: TranscriptionOptions;
  setOptions: React.Dispatch<React.SetStateAction<TranscriptionOptions>>;
  disabled: boolean;
}

export function AdvancedOptions({
  options,
  setOptions,
  disabled,
}: AdvancedOptionsProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border border-slate-200 rounded-xl bg-slate-50/50 overflow-hidden">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled}
        className="w-full px-4 py-3 flex items-center justify-between text-left text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
      >
        <div className="flex items-center space-x-2">
          <SlidersHorizontal className="w-4 h-4 text-slate-500" />
          <span>Pengaturan AI & Bahasa (Model: {options.model}, Bahasa: {options.language.toUpperCase()})</span>
        </div>
        {isOpen ? (
          <ChevronUp className="w-4 h-4 text-slate-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-400" />
        )}
      </button>

      {isOpen && (
        <div className="p-4 border-t border-slate-200 bg-white grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Model Whisper (faster-whisper)
            </label>
            <select
              value={options.model}
              onChange={(e) =>
                setOptions((prev) => ({ ...prev, model: e.target.value }))
              }
              disabled={disabled}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 text-slate-800"
            >
              <option value="large-v3-turbo">
                large-v3-turbo (Paling Presisi + Cepat) - Disarankan
              </option>
              <option value="medium">medium (Akurat & Standar)</option>
              <option value="small">small (Ringan, Hemat RAM ~2GB)</option>
              <option value="base">base (Super Cepat ~1GB)</option>
              <option value="tiny">tiny (Ultra Ringan)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Bahasa Utama Audio
            </label>
            <select
              value={options.language}
              onChange={(e) =>
                setOptions((prev) => ({ ...prev, language: e.target.value }))
              }
              disabled={disabled}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 text-slate-800"
            >
              <option value="id">Bahasa Indonesia (id)</option>
              <option value="en">Bahasa Inggris (en)</option>
              <option value="auto">Deteksi Otomatis (auto-detect)</option>
            </select>
          </div>

          <div className="md:col-span-2 pt-1 flex items-center justify-between border-t border-slate-100">
            <div className="flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span className="text-xs text-slate-600">
                Silero VAD (Filter Hening & Musik Bawaan Aktif)
              </span>
            </div>
            <span className="text-[11px] text-slate-400">
              Mencegah halusinasi & percepat inferensi hingga 40%
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
