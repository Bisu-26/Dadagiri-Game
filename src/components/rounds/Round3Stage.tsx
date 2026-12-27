"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Play,
  Pause,
  RotateCcw,
  Flame,
  Check,
  X,
  SkipForward,
  ArrowRight,
  Zap,
  Sparkles,
} from "lucide-react";
import { RoomState } from "@/types/game";
import { useStudio } from "@/context/StudioContext";
import { GAME_STRINGS } from "@/lib/gameI18n";
import { MediaPromptPlayer } from "@/components/MediaPromptPlayer";
import { StudioBuzzer } from "@/components/StudioBuzzer";
import {
  buzzRound3Steal,
  nextRound3QuestionOnly,
  nextRound3Turn,
  openRound3Steal,
  resolveRound3Answer,
  selectRound3Tier,
  setRoomPhase,
  setRound3AnswerSelection,
  setRound3TimerRunning,
  toggleRound3Challenge,
} from "@/lib/roomService";
import { studioSound } from "@/lib/sound";

interface Round3StageProps {
  room: RoomState;
  isHost: boolean;
  isViewer?: boolean;
  currentUserId?: string;
}

export function Round3Stage({ room, isHost, isViewer, currentUserId }: Round3StageProps) {
  const { language } = useStudio();
  const gs = GAME_STRINGS[language];
  const r3 = room.round3;
  const question = r3 ? room.questionPack.round3[r3.questionIdx] : undefined;

  const [displaySeconds, setDisplaySeconds] = useState(r3?.secondsLeft ?? 60);

  useEffect(() => {
    if (!r3) return;
    setDisplaySeconds(r3.secondsLeft);
    if (!r3.timerRunning) return;

    const interval = setInterval(() => {
      setDisplaySeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          if (isHost) {
            studioSound.playWrong();
            setRound3TimerRunning(room.code, false, 0);
          }
          return 0;
        }
        if (prev <= 10) studioSound.playTick();
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [r3?.timerRunning, r3?.timerUpdatedAt, r3?.secondsLeft, isHost, room.code, r3]);

  if (!r3 || !question) return null;

  const activeId = r3.turnOrder[r3.currentTurnIdx];
  const activeContestant = room.participants.find((p) => p.id === activeId);
  const buzzerWinner = r3.buzzerWinnerId
    ? room.participants.find((p) => p.id === r3.buzzerWinnerId)
    : undefined;

  const isMyTurn = !isViewer && !r3.turnCompleted && currentUserId === activeId;
  const canControlAnswer =
    !isViewer &&
    !r3.turnCompleted &&
    (isMyTurn || (r3.stealOpen && currentUserId === r3.buzzerWinnerId));
  const canStealBuzz =
    !isViewer &&
    !r3.turnCompleted &&
    Boolean(r3.stealOpen) &&
    !r3.buzzerWinnerId &&
    Boolean(currentUserId) &&
    currentUserId !== activeId;

  // Build visible options based on selectedTier (ensuring correct option is always included!)
  const visibleOptionIndices = (() => {
    if (r3.selectedTier === null || r3.selectedTier === 0) return [];
    const all = [0, 1, 2, 3];
    if (r3.selectedTier === 4) return all;
    const others = all.filter((i) => i !== question.correctIndex);
    const chosen = [question.correctIndex, ...others.slice(0, r3.selectedTier - 1)];
    return chosen.sort((a, b) => a - b);
  })();

  return (
    <section className="space-y-6">
      {/* Header + 60s Studio Timer */}
      <div className="studio-glass-gold rounded-3xl p-5 sm:p-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFD700]/20 px-3 py-1 text-xs font-extrabold text-[#FFD700]">
            <Sparkles className="h-3.5 w-3.5" /> ROUND 3 • POWER PLAY
          </span>
          <h2 className="mt-2 text-xl sm:text-2xl font-extrabold text-white">{gs.r3.title}</h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-300">{gs.r3.subtitle}</p>
        </div>

        {/* Countdown Clock */}
        <div className="flex items-center gap-4">
          <div
            className={`flex h-20 w-24 flex-col items-center justify-center rounded-2xl border-2 font-mono ${
              displaySeconds <= 10
                ? "border-rose-500 bg-rose-500/15 text-rose-300 animate-pulse"
                : "border-[#00E5FF] bg-[#060B19] text-[#00E5FF]"
            }`}
          >
            <span className="text-3xl font-extrabold">{displaySeconds}</span>
            <span className="text-[10px] uppercase">{gs.common.seconds}</span>
          </div>

          {isHost && (
            <button
              type="button"
              onClick={() => {
                studioSound.playFanfare();
                setRoomPhase(room.code, "round_4");
              }}
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#00E5FF] to-cyan-400 px-4 py-3 text-xs font-extrabold text-[#060B19] cursor-pointer"
            >
              <span>{gs.common.nextRound}: Round 4</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Descending Score Turn Queue (hidden on Screen Viewer!) */}
      {!isViewer && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-cyan-500/20 bg-[#080F24]/90 px-4 py-3 text-xs">
          <span className="font-bold text-cyan-300">{gs.r4.turnOrderLabel}</span>
          {r3.turnOrder.map((pid, idx) => {
            const p = room.participants.find((item) => item.id === pid);
            if (!p) return null;
            const current = idx === r3.currentTurnIdx;
            const done = idx < r3.currentTurnIdx;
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

      {/* Active Contestant & Challenge Banner */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          {/* Active Turn Bar */}
          <div className="studio-glass rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{activeContestant?.avatar || "🎤"}</span>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                  {gs.r3.activeContestant}
                </p>
                <p className="text-lg font-extrabold text-white">
                  {activeContestant?.name || "—"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {r3.challengeActive && (
                <motion.span
                  animate={{ scale: [1, 1.07, 1] }}
                  transition={{ duration: 0.9, repeat: Infinity }}
                  className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-rose-500 to-amber-500 px-3.5 py-1.5 text-xs font-extrabold text-white shadow-[0_0_20px_rgba(244,63,94,0.6)]"
                >
                  <Flame className="h-4 w-4" /> {gs.r3.challengeArmed}
                </motion.span>
              )}

              {(isMyTurn || isHost) && (
                <button
                  type="button"
                  onClick={() => {
                    studioSound.playBuzzer();
                    toggleRound3Challenge(room.code);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-extrabold transition-all cursor-pointer ${
                    r3.challengeActive
                      ? "border-rose-400 bg-rose-500/25 text-rose-200"
                      : "border-[#FFD700]/45 bg-[#FFD700]/10 text-[#FFD700] hover:bg-[#FFD700]/20"
                  }`}
                >
                  <Flame className="h-4 w-4" />
                  <span>{gs.r3.challenge2x}</span>
                </button>
              )}
            </div>
          </div>

          {/* Multimedia Prompt Card */}
          <div className="studio-glass rounded-3xl p-6">
            <MediaPromptPlayer
              mediaType={question.mediaType}
              mediaUrl={question.mediaUrl}
              altText={question.prompt}
            />

            <h3 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-tight">
              {question.prompt}
            </h3>

            {/* Option Tier Matrix Selector */}
            <div className="mt-5">
              <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-cyan-200">
                {gs.r3.chooseTier}
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {(
                  [
                    { tier: 0 as const, label: gs.r3.tier0 },
                    { tier: 4 as const, label: gs.r3.tier4 },
                    { tier: 3 as const, label: gs.r3.tier3 },
                    { tier: 2 as const, label: gs.r3.tier2 },
                  ] as const
                ).map((item) => {
                  const active = r3.selectedTier === item.tier;
                  return (
                    <button
                      key={item.tier}
                      type="button"
                      disabled={!isMyTurn && !isHost}
                      onClick={() => {
                        studioSound.playClick();
                        selectRound3Tier(room.code, item.tier);
                      }}
                      className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition-all ${
                        active
                          ? "border-[#FFD700] bg-[#FFD700]/20 text-[#FFD700]"
                          : "border-cyan-500/25 bg-[#080F24] text-slate-200 hover:border-[#00E5FF]"
                      } ${isMyTurn || isHost ? "cursor-pointer" : "opacity-60"}`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Direct Answer Box OR Option Buttons */}
            {r3.selectedTier === 0 && (
              <div className="mt-4">
                <input
                  type="text"
                  disabled={!canControlAnswer && !isHost}
                  value={r3.directGuessText}
                  onChange={(e) => setRound3AnswerSelection(room.code, null, e.target.value)}
                  placeholder={gs.r3.directAnswerPlaceholder}
                  className="w-full rounded-xl border border-[#FFD700]/40 bg-[#060B19] px-4 py-3 text-sm text-white"
                />
              </div>
            )}

            {visibleOptionIndices.length > 0 && (
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {visibleOptionIndices.map((optIdx) => {
                  const selected = r3.selectedOptionIdx === optIdx;
                  const isCorrectOpt = optIdx === question.correctIndex;
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={!canControlAnswer && !isHost}
                      onClick={() => {
                        studioSound.playClick();
                        setRound3AnswerSelection(room.code, optIdx);
                      }}
                      className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-bold transition-all ${
                        selected
                          ? "border-[#FFD700] bg-[#FFD700]/20 text-[#FFD700]"
                          : "border-cyan-500/30 bg-[#080F24] text-white hover:border-[#00E5FF]"
                      } ${canControlAnswer || isHost ? "cursor-pointer" : "opacity-80"}`}
                    >
                      <span>{question.options[optIdx]}</span>
                      {isHost && !room.hideHostAnswers && isCorrectOpt && (
                        <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] text-emerald-300">
                          ✓
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {isHost && !room.hideHostAnswers && (
              <div className="mt-4 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-2 text-xs text-emerald-200">
                <strong>Host Answer Key:</strong> {question.directAnswer} (
                {question.options[question.correctIndex]})
              </div>
            )}
            {(isViewer || isHost) && r3.selectedTier === 0 && r3.directGuessText && (
              <div className="mt-4 rounded-xl border border-cyan-400/30 bg-cyan-500/10 px-3.5 py-2 text-sm text-cyan-100">
                <strong>{activeContestant?.name}:</strong> &ldquo;{r3.directGuessText}&rdquo;
              </div>
            )}
          </div>
        </div>

        {/* Right Panel: Host Controls OR Opponent Buzzer Steal */}
        <div className="space-y-4">
          {r3.stealOpen && (
            <div className="studio-glass rounded-2xl p-4 text-center border-rose-500/40">
              <p className="mb-2 text-xs font-bold text-rose-300">{gs.r3.stealModeBanner}</p>
              <StudioBuzzer
                disabled={!canStealBuzz}
                lockedByName={buzzerWinner?.name || null}
                isMyLock={buzzerWinner?.id === currentUserId}
                label={gs.common.buzzNow}
                lockedLabel={gs.common.buzzLockedBy}
                spacebarHint={gs.common.spacebarHint}
                onBuzz={() => {
                  if (!currentUserId) return;
                  studioSound.playBuzzer();
                  buzzRound3Steal(room.code, currentUserId);
                }}
              />
            </div>
          )}

          {isHost && (
            <div className="studio-glass-gold rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-extrabold text-[#FFD700]">{gs.common.hostControls}</h3>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    studioSound.playClick();
                    setRound3TimerRunning(room.code, !r3.timerRunning, displaySeconds);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-cyan-400/40 bg-cyan-500/15 py-2.5 text-xs font-bold text-cyan-100 cursor-pointer"
                >
                  {r3.timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  <span>{r3.timerRunning ? gs.r3.pauseTimer : gs.r3.startTimer}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    studioSound.playClick();
                    setRound3TimerRunning(room.code, false, 60);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 py-2.5 text-xs font-bold text-slate-200 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>{gs.r3.resetTurn}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  disabled={r3.turnCompleted}
                  onClick={() => resolveRound3Answer(room.code, true)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 py-3 text-xs font-extrabold text-[#060B19] disabled:opacity-40 cursor-pointer"
                >
                  <Check className="h-4 w-4" />
                  <span>{gs.common.correct}</span>
                </button>

                <button
                  type="button"
                  disabled={r3.turnCompleted}
                  onClick={() => resolveRound3Answer(room.code, false)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-500 py-3 text-xs font-extrabold text-white disabled:opacity-40 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                  <span>{gs.common.wrong}</span>
                </button>
              </div>

              <button
                type="button"
                disabled={r3.turnCompleted}
                onClick={() => {
                  studioSound.playBuzzer();
                  openRound3Steal(room.code);
                }}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-amber-400/45 bg-amber-500/15 py-2.5 text-xs font-bold text-amber-200 disabled:opacity-40 cursor-pointer"
              >
                <Zap className="h-4 w-4" />
                <span>{gs.r3.openSteal}</span>
              </button>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    studioSound.playClick();
                    nextRound3QuestionOnly(room.code);
                  }}
                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-white/15 bg-white/5 py-2 text-xs font-bold text-slate-200 cursor-pointer"
                >
                  <SkipForward className="h-3.5 w-3.5" />
                  <span>{gs.r3.nextQuestion}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    studioSound.playJoin();
                    nextRound3Turn(room.code);
                  }}
                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#FFD700]/40 bg-[#FFD700]/15 py-2 text-xs font-bold text-[#FFD700] cursor-pointer"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                  <span>{gs.r3.nextContestant}</span>
                </button>
              </div>
            </div>
          )}

          {r3.lastOutcome && (
            <div
              className={`rounded-2xl border p-4 text-center ${
                r3.lastOutcome.correct
                  ? "border-emerald-400/45 bg-emerald-500/15 text-emerald-200"
                  : "border-rose-400/45 bg-rose-500/15 text-rose-200"
              }`}
            >
              <p className="text-xs font-bold">{r3.lastOutcome.participantName}</p>
              <p className="font-mono text-2xl font-extrabold">
                {r3.lastOutcome.delta > 0 ? `+${r3.lastOutcome.delta}` : r3.lastOutcome.delta}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
