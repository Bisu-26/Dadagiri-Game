"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Sparkles,
  Check,
  X,
  ArrowRight,
  Bot,
  Lock,
  Clock,
  Lightbulb,
  SkipForward,
} from "lucide-react";
import { RoomState } from "@/types/game";
import { useStudio } from "@/context/StudioContext";
import { GAME_STRINGS } from "@/lib/gameI18n";
import {
  finalizeRound4Googly,
  nextRound4Turn,
  overrideRound4Current,
  setRoomPhase,
  simulateRound4CurrentBot,
  submitRound4Answer,
} from "@/lib/roomService";
import { studioSound } from "@/lib/sound";

interface Round4StageProps {
  room: RoomState;
  isHost: boolean;
  isViewer?: boolean;
  currentUserId?: string;
}

export function Round4Stage({ room, isHost, isViewer, currentUserId }: Round4StageProps) {
  const { language } = useStudio();
  const gs = GAME_STRINGS[language];
  const r4 = room.round4;

  const [answerText, setAnswerText] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(60);

  useEffect(() => {
    if (!r4 || r4.finalized || r4.turnResolved) return;
    const updateTimer = () => {
      const elapsed = Math.floor((Date.now() - r4.turnStartedAt) / 1000);
      const rem = Math.max(0, r4.durationSec - elapsed);
      setSecondsLeft(rem);
    };
    updateTimer();
    const id = setInterval(updateTimer, 1000);
    return () => clearInterval(id);
  }, [r4]);

  if (!r4) return null;

  const activeId = r4.turnOrder[r4.currentTurnIdx];
  const activeParticipant = room.participants.find((p) => p.id === activeId);
  const activeQuestion =
    room.questionPack.round4[r4.questionIdx % Math.max(1, room.questionPack.round4.length)];
  const activeSub = activeId ? r4.submissions[activeId] : undefined;
  const isMyTurn = !isHost && !isViewer && Boolean(currentUserId && currentUserId === activeId);
  const isLastTurn = r4.currentTurnIdx >= r4.turnOrder.length - 1;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUserId || !isMyTurn || !answerText.trim() || r4.finalized || r4.turnResolved) {
      return;
    }
    studioSound.playClick();
    await submitRound4Answer(room.code, currentUserId, answerText);
    setAnswerText("");
  };

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="studio-glass-gold rounded-3xl p-5 sm:p-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-500/20 px-3 py-1 text-xs font-extrabold text-purple-200">
            <Sparkles className="h-3.5 w-3.5" /> ROUND 4 • GOOGLY ({r4.currentTurnIdx + 1}/
            {Math.max(1, r4.turnOrder.length)})
          </span>
          <h2 className="mt-2 text-xl sm:text-2xl font-extrabold text-white">{gs.r4.title}</h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-300">{gs.r4.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-2xl border border-[#00E5FF]/40 bg-[#060B19] px-4 py-2 font-mono text-xl font-extrabold text-[#00E5FF]">
            <Clock className="h-5 w-5" />
            <span>{secondsLeft}s</span>
          </div>

          {isHost && (
            <>
              {!r4.finalized && !r4.turnResolved && activeParticipant?.isBot && (
                <button
                  type="button"
                  onClick={() => {
                    studioSound.playJoin();
                    simulateRound4CurrentBot(room.code);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-purple-400/40 bg-purple-500/15 px-3.5 py-2.5 text-xs font-bold text-purple-200 cursor-pointer"
                >
                  <Bot className="h-4 w-4" />
                  <span>{gs.common.simulateDemo}</span>
                </button>
              )}

              {!r4.finalized && !isLastTurn && (
                <button
                  type="button"
                  onClick={() => {
                    studioSound.playClick();
                    nextRound4Turn(room.code);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#FFD700] to-amber-400 px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#060B19] cursor-pointer"
                >
                  <SkipForward className="h-4 w-4" />
                  <span>{gs.r4.nextContestant}</span>
                </button>
              )}

              {!r4.finalized && isLastTurn && r4.turnResolved && (
                <button
                  type="button"
                  onClick={() => {
                    studioSound.playFanfare();
                    finalizeRound4Googly(room.code);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#FFD700] to-amber-400 px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#060B19] cursor-pointer"
                >
                  <Check className="h-4 w-4" />
                  <span>{gs.r4.finalizeGoogly}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  studioSound.playFanfare();
                  setRoomPhase(room.code, "round_5");
                }}
                className="inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#00E5FF] to-cyan-400 px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#060B19] cursor-pointer"
              >
                <span>{gs.common.nextRound}: Round 5</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Descending Score Turn Queue (Host & Contestants only — hidden on Screen Viewer!) */}
      {!isViewer && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-cyan-500/20 bg-[#080F24]/90 px-4 py-3 text-xs">
          <span className="font-bold text-cyan-300">{gs.r4.turnOrderLabel}</span>
          {r4.turnOrder.map((pid, idx) => {
            const p = room.participants.find((item) => item.id === pid);
            if (!p) return null;
            const current = idx === r4.currentTurnIdx && !r4.finalized;
            const done = idx < r4.currentTurnIdx || r4.finalized;
            return (
              <span
                key={pid}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-bold ${
                  current
                    ? "bg-[#FFD700] text-[#060B19]"
                    : done
                      ? "bg-emerald-500/20 text-emerald-300"
                      : "bg-white/5 text-slate-300"
                }`}
              >
                <span>#{idx + 1}</span>
                <span>{p.avatar}</span>
                <span>{p.name}</span>
              </span>
            );
          })}
        </div>
      )}

      {/* Active 1-by-1 Googly Riddle Stage (Shown Big to Everyone) */}
      {activeQuestion && (
        <motion.div
          key={`${activeId}-${activeQuestion.id}`}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="studio-glass rounded-3xl p-6 sm:p-10 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{activeParticipant?.avatar || "🧩"}</span>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                  {gs.r4.yourSecretRiddle}
                </p>
                <p className="text-lg font-extrabold text-[#FFD700]">
                  {activeParticipant?.name || "—"}
                </p>
              </div>
            </div>

            {activeSub && (
              <span
                className={`rounded-full px-3.5 py-1.5 font-mono text-xs font-extrabold ${
                  activeSub.status === "correct"
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/40"
                    : activeSub.status === "wrong"
                      ? "bg-rose-500/20 text-rose-300 border border-rose-400/40"
                      : "bg-slate-800 text-slate-300"
                }`}
              >
                {activeSub.delta > 0 ? `+${activeSub.delta}` : activeSub.delta} pts
              </span>
            )}
          </div>

          {/* Extra Large Riddle Text */}
          <h3 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-tight">
            {activeQuestion.riddle}
          </h3>

          {activeQuestion.hint && (
            <p className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/25 bg-amber-500/10 px-3.5 py-2 text-xs sm:text-sm text-amber-200">
              <Lightbulb className="h-4 w-4 shrink-0" />
              <span>
                {gs.r4.hintLabel}: {activeQuestion.hint}
              </span>
            </p>
          )}

          {/* Answer input ONLY for the active contestant on their turn */}
          {isMyTurn && !r4.turnResolved && !r4.finalized && secondsLeft > 0 && (
            <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row pt-2">
              <input
                type="text"
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                placeholder={gs.r2.enterGuessPlaceholder}
                className="flex-1 rounded-xl border border-cyan-500/35 bg-[#060B19] px-4 py-3.5 text-base text-white"
              />
              <button
                type="submit"
                disabled={!answerText.trim()}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FFD700] to-amber-400 px-6 py-3.5 text-sm font-extrabold text-[#060B19] cursor-pointer"
              >
                <Lock className="h-4 w-4" />
                <span>{gs.r4.submitRiddleAnswer}</span>
              </button>
            </form>
          )}

          {/* Submitted Answer Display (Visible to Host, Screen Viewer & Contestants after lock) */}
          {activeSub && (
            <div className="rounded-2xl border border-cyan-400/35 bg-[#080F24] p-4">
              <p className="text-sm font-bold text-[#FFD700]">
                {activeParticipant?.name}: &ldquo;{activeSub.answer || "—"}&rdquo;
              </p>
            </div>
          )}

          {/* Secret Answer Key (Hidden when Host turns on Big Screen Hide Answers until resolved) */}
          {((isHost && !room.hideHostAnswers) || r4.turnResolved || r4.finalized) && (
            <div className="rounded-2xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
              <strong>{gs.builder.answerLabel}:</strong> {activeQuestion.answer}
            </div>
          )}

          {/* Host Manual Evaluation / Override for Current Turn */}
          {isHost && !r4.finalized && (
            <div className="flex flex-wrap gap-2.5 border-t border-cyan-500/15 pt-4">
              <button
                type="button"
                onClick={() => overrideRound4Current(room.code, "correct")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-[#060B19] cursor-pointer"
              >
                <Check className="h-4 w-4" /> {gs.r4.markCorrect}
              </button>
              <button
                type="button"
                onClick={() => overrideRound4Current(room.code, "wrong")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500 px-4 py-2.5 text-xs font-extrabold text-white cursor-pointer"
              >
                <X className="h-4 w-4" /> {gs.r4.markWrong}
              </button>
              <button
                type="button"
                onClick={() => overrideRound4Current(room.code, "timeout")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-slate-200 cursor-pointer"
              >
                <Clock className="h-4 w-4" /> {gs.r4.markTimeout}
              </button>
            </div>
          )}
        </motion.div>
      )}
    </section>
  );
}
