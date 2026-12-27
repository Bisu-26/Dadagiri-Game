"use client";

import React from "react";
import Link from "next/link";
import { Volume2, VolumeX, Cloud, Cpu } from "lucide-react";
import { useStudio } from "@/context/StudioContext";
import { AppLanguage } from "@/types/game";

const LANG_OPTIONS: { code: AppLanguage; label: string }[] = [
  { code: "bn", label: "বাংলা" },
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
];

export function StudioHeader({ roomCode }: { roomCode?: string }) {
  const { language, setLanguage, t, muted, toggleMute, firebaseReady } = useStudio();

  return (
    <header className="relative z-30 border-b border-cyan-500/15 bg-[#060B19]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Brand Logo Crest */}
        <Link href="/" className="group flex items-center gap-3">
          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border-2 border-[#FFD700]/60 shadow-[0_0_24px_rgba(255,215,0,0.28)] transition-transform group-hover:scale-105">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/dadagiri-logo.jpg"
              alt="DADAGIRI Unlimited Logo"
              className="h-full w-full object-cover"
            />
            <span className="absolute right-0.5 top-0.5 flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500 border border-[#060B19]" />
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base sm:text-lg font-extrabold tracking-tight bg-gradient-to-r from-[#FFD700] via-amber-200 to-[#00E5FF] bg-clip-text text-transparent">
                {t.brandTitle}
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-red-500/40 bg-red-500/15 px-2 py-0.5 text-[10px] font-bold tracking-wider text-red-300">
                <span className="h-1.5 w-1.5 rounded-full bg-red-400 animate-pulse" />
                {t.liveBroadcastTag}
              </span>
            </div>
            <p className="text-[11px] text-cyan-200/75 font-medium">{t.brandSubtitle}</p>
          </div>
        </Link>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {roomCode && (
            <div className="hidden md:flex items-center gap-2 rounded-lg border border-[#FFD700]/35 bg-[#FFD700]/10 px-3 py-1.5">
              <span className="text-[11px] uppercase tracking-wider text-amber-200/80">
                {t.lobby.roomCodeTitle}
              </span>
              <span className="font-mono text-sm font-bold tracking-widest text-[#FFD700]">
                {roomCode}
              </span>
            </div>
          )}

          <div
            className={`hidden sm:flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
              firebaseReady
                ? "border-emerald-400/35 bg-emerald-500/10 text-emerald-300"
                : "border-cyan-400/30 bg-cyan-500/10 text-cyan-200"
            }`}
          >
            {firebaseReady ? <Cloud className="h-3.5 w-3.5" /> : <Cpu className="h-3.5 w-3.5" />}
            <span>{firebaseReady ? t.syncFirebase : t.syncLocal}</span>
          </div>

          {/* Language Switcher */}
          <div
            role="group"
            aria-label="Language switcher"
            className="flex items-center rounded-xl border border-cyan-500/25 bg-[#0D152B]/90 p-0.5"
          >
            {LANG_OPTIONS.map((opt) => {
              const active = language === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLanguage(opt.code)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? "bg-gradient-to-r from-[#00E5FF] to-cyan-400 text-[#060B19] shadow-[0_0_14px_rgba(0,229,255,0.45)]"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Mute Toggle */}
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? t.soundMuted : t.soundOn}
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
              muted
                ? "border-rose-500/35 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25"
                : "border-cyan-400/30 bg-cyan-500/10 text-cyan-100 hover:bg-cyan-500/20"
            }`}
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4 text-[#00E5FF]" />}
            <span className="hidden sm:inline">{muted ? t.soundMuted : t.soundOn}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
