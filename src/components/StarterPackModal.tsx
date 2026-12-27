"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, X, CheckCircle2 } from "lucide-react";
import { QuestionPack } from "@/types/game";
import { useStudio } from "@/context/StudioContext";

interface StarterPackModalProps {
  open: boolean;
  onClose: () => void;
  pack: QuestionPack;
}

export function StarterPackModal({ open, onClose, pack }: StarterPackModalProps) {
  const { t } = useStudio();

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#040814]/88 p-4 backdrop-blur-xl"
        >
          <motion.div
            initial={{ scale: 0.94, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 14 }}
            className="studio-glass max-h-[85vh] w-full max-w-3xl overflow-y-auto rounded-3xl p-6 sm:p-7"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#00E5FF]/15 text-[#00E5FF] border border-[#00E5FF]/35">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-white">
                    {t.lobby.questionBankTitle}
                  </h2>
                  <p className="text-xs text-slate-300 mt-0.5">{t.lobby.questionBankDesc}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-white/15 bg-white/5 p-2 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl border border-cyan-500/20 bg-[#080F24]/80 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-bold text-[#FFD700]">{t.rounds[0].name}</span>
                  <span className="text-xs font-mono text-cyan-300">{pack.round1.length} Qs</span>
                </div>
                <ul className="space-y-1.5 text-xs text-slate-200">
                  {pack.round1.map((q) => (
                    <li key={q.id} className="flex items-start gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>
                        {q.prompt} <strong className="text-cyan-300">({q.options.join(" / ")})</strong>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-cyan-500/20 bg-[#080F24]/80 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-bold text-[#FFD700]">{t.rounds[1].name}</span>
                  <span className="text-xs font-mono text-cyan-300">
                    {pack.round2.length} Set • 6 Clues
                  </span>
                </div>
                {pack.round2[0] && (
                  <p className="text-xs text-slate-200">
                    Clue 1: &ldquo;{pack.round2[0].clues[0]}&rdquo; →{" "}
                    <strong className="text-emerald-300">{pack.round2[0].targetAnswer}</strong>
                  </p>
                )}
              </div>

              <div className="rounded-2xl border border-cyan-500/20 bg-[#080F24]/80 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-bold text-[#FFD700]">{t.rounds[2].name}</span>
                  <span className="text-xs font-mono text-cyan-300">{pack.round3.length} Prompt</span>
                </div>
                {pack.round3[0] && (
                  <p className="text-xs text-slate-200">
                    [{pack.round3[0].mediaType.toUpperCase()}] {pack.round3[0].prompt}
                  </p>
                )}
              </div>

              <div className="rounded-2xl border border-cyan-500/20 bg-[#080F24]/80 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-bold text-[#FFD700]">{t.rounds[3].name}</span>
                  <span className="text-xs font-mono text-cyan-300">{pack.round4.length} Riddle</span>
                </div>
                {pack.round4[0] && (
                  <p className="text-xs text-slate-200">{pack.round4[0].riddle}</p>
                )}
              </div>

              <div className="rounded-2xl border border-cyan-500/20 bg-[#080F24]/80 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-bold text-[#FFD700]">{t.rounds[4].name}</span>
                  <span className="text-xs font-mono text-cyan-300">
                    {pack.round5.length} Rapid-Fire Qs
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  1. {pack.round5[0]?.prompt} • 2. {pack.round5[1]?.prompt} ... (+
                  {Math.max(0, pack.round5.length - 2)} more)
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
