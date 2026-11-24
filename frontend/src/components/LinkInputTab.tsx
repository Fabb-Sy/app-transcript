"use client";

import React, { useMemo } from "react";
import { Link2, Youtube, Instagram, Twitter, Video } from "lucide-react";
import { SupportedPlatform } from "../lib/types";

interface LinkInputTabProps {
  url: string;
  setUrl: (url: string) => void;
  isLoading: boolean;
  onSubmit: () => void;
}

export function LinkInputTab({
  url,
  setUrl,
  isLoading,
  onSubmit,
}: LinkInputTabProps) {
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

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-1.5">
          Tautan Video Sosial Media
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Link2 className="w-5 h-5" />
          </div>
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={isLoading}
            placeholder="Tempel link YouTube, TikTok, Instagram Reel, Twitter/X, atau Facebook..."
            className="w-full pl-11 pr-28 py-3 bg-white border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-800 disabled:bg-slate-50 transition shadow-sm"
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

      <div className="flex items-center justify-between text-xs text-slate-500">
        <span className="flex items-center gap-1.5">
          ⚡ <strong>Stream-Only</strong>: Hanya menyedot audio tanpa mendownload video 4K/HD
        </span>
        <div className="flex gap-2">
          <span>YouTube</span> • <span>TikTok</span> • <span>Instagram</span> • <span>X</span>
        </div>
      </div>
    </div>
  );
}
