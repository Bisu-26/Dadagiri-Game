"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Trophy, X, MapPin, Flame } from "lucide-react";
import { Participant } from "@/types/game";
import { useStudio } from "@/context/StudioContext";
import { getDistrictLabel } from "@/lib/i18n";

interface ScoreboardOverlayProps {
  open: boolean;
  isHost: boolean;
  onClose: () => void;
  participants: Participant[];
  seasonName: string;
}

export function ScoreboardOverlay({
  open,
  isHost,
  onClose,
  participants,
  seasonName,
}: ScoreboardOverlayProps) {
  const { language, t } = useStudio();
  const sorted = [...participants].sort((a, b) => b.score - a.score || a.seatIndex - b.seatIndex);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#040814]/94 p-4 backdrop-blur-xl"
        >
          <motion.div
            initial={{ scale: 0.92, y: 24, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.94, y: 18, opacity: 0 }}
            transition={{ type: "spring", stiffness: 230, damping: 24 }}
            className="studio-glass-gold relative w-full max-w-4xl rounded-3xl p-6 sm:p-8"
          >
            <div className="mb-6 flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="h-14 w-14 overflow-hidden rounded-2xl border-2 border-[#FFD700] shadow-[0_0_25px_rgba(255,215,0,0.45)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/dadagiri-logo.jpg"
                    alt="Dadagiri Logo"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-[#00E5FF]">
                    {seasonName}
                  </p>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-white flex items-center gap-2">
                    <Trophy className="h-5 w-5 text-[#FFD700]" />
                    <span>{t.lobby.scoreboardTitle}</span>
                  </h2>
                </div>
              </div>

              {isHost && (
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-white/15 bg-white/5 p-2 text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>

            {sorted.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-cyan-500/25 py-12 text-center text-slate-400">
                {t.lobby.waitingSeat}
              </div>
            ) : (
              <div className="space-y-3">
                {sorted.map((p, idx) => {
                  const isLeader = idx === 0;
                  return (
                    <motion.div
                      key={p.id}
                      layout
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 ${
                        isLeader
                          ? "border-[#FFD700]/60 bg-gradient-to-r from-[#FFD700]/15 via-[#101C3B]/85 to-[#0B1328]/90"
                          : "border-cyan-500/20 bg-[#0D152B]/80"
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <div
                          className={`flex h-9 w-9 items-center justify-center rounded-xl font-mono text-sm font-extrabold ${
                            idx === 0
                              ? "bg-[#FFD700] text-[#060B19]"
                              : idx === 1
                                ? "bg-slate-200 text-[#060B19]"
                                : idx === 2
                                  ? "bg-amber-600 text-white"
                                  : "bg-slate-800 text-cyan-200"
                          }`}
                        >
                          #{idx + 1}
                        </div>

                        <span className="text-2xl">{p.avatar}</span>

                        <div>
                          <div className="font-bold text-white">{p.name}</div>
                          <div className="flex items-center gap-1 text-xs text-cyan-200/80">
                            <MapPin className="h-3 w-3 text-[#00E5FF]" />
                            <span>{getDistrictLabel(p.district, language)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="hidden sm:flex items-center gap-1 rounded-lg border border-orange-400/25 bg-orange-500/10 px-2.5 py-1 text-xs font-bold text-orange-300">
                          <Flame className="h-3.5 w-3.5" />
                          <span>x{p.streak}</span>
                        </div>
                        <div className="min-w-[68px] text-right font-mono text-2xl font-extrabold text-[#FFD700]">
                          {p.score}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
