"use client";

import React from "react";
import { Mic, Sparkles, Cpu } from "lucide-react";

export function Header() {
  return (
    <header className="border-b border-slate-200 bg-white/80 backdrop-blur sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-blue-600 text-white p-2 rounded-xl shadow-sm">
            <Mic className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-lg text-slate-900 leading-tight flex items-center gap-2">
              App Transcript
              <span className="text-xs bg-blue-100 text-blue-700 font-medium px-2 py-0.5 rounded-full">
                Native ASR
              </span>
            </h1>
            <p className="text-xs text-slate-500">
              Fast, Efficient & High-Precision Speech-to-Text
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-1.5 text-xs text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
            <Cpu className="w-4 h-4 text-emerald-600" />
            <span className="font-medium text-slate-700">faster-whisper</span>
            <span className="text-slate-400">|</span>
            <span className="text-emerald-600 font-semibold">100% Free</span>
          </div>
        </div>
      </div>
    </header>
  );
}
