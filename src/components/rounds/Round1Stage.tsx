"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Crown,
  Sparkles,
  ArrowRight,
  Bot,
  Unlock,
  AlertTriangle,
  SkipForward,
  Lock,
} from "lucide-react";
import { RoomState } from "@/types/game";
import { useStudio } from "@/context/StudioContext";
import { GAME_STRINGS } from "@/lib/gameI18n";
import { StudioBuzzer } from "@/components/StudioBuzzer";
import {
  buzzRound1,
  finalizeRound1Podiums,
  nextRound1Question,
  openRound1OptionsAndBuzzer,
  setRoomPhase,
  simulateRound1BotBuzz,
  submitRound1BuzzerOption,
} from "@/lib/roomService";
import { studioSound } from "@/lib/sound";

interface Round1StageProps {
  room: RoomState;
  isHost: boolean;
  isViewer?: boolean;
  currentUserId?: string;
}

export function Round1Stage({ room, isHost, isViewer, currentUserId }: Round1StageProps) {
  const { language } = useStudio();
  const gs = GAME_STRINGS[language];
  const r1 = room.round1;
  const questions = room.questionPack.round1.slice(0, 3);
  const currentQ = r1 ? questions[r1.questionIdx] : undefined;

  if (!r1 || !currentQ) return null;

  const hasBots = room.participants.some((p) => p.isBot);
  const buzzerWinner = r1.buzzerWinnerId
    ? room.participants.find((p) => p.id === r1.buzzerWinnerId)
    : undefined;

  const isFalseStarted = Boolean(currentUserId && r1.falseStartIds.includes(currentUserId));
  const isBuzzerWinner = Boolean(currentUserId && r1.buzzerWinnerId === currentUserId);
  const canBuzz =
    !isHost &&
    !isViewer &&
    !r1.finalized &&
    Boolean(currentUserId) &&
    r1.stage !== "resolved" &&
    !isFalseStarted &&
    !r1.buzzerWinnerId;

  // Can this participant see/click the 2 options?
  // Rule: Wait until answering stage AND win the buzzer AND NOT false-started during Question Time!
  const participantCanPickOption =
    !isHost &&
    !isViewer &&
    r1.stage === "answering" &&
    isBuzzerWinner &&
    !isFalseStarted;

  const showOptionsDisplay =
    isHost ||
    (isViewer && r1.stage !== "reading") ||
    r1.stage === "resolved" ||
    participantCanPickOption;

  const isLastQuestion = r1.questionIdx >= questions.length - 1;

  const handleBuzz = async () => {
    if (!currentUserId || isHost || isViewer) return;
    if (r1.stage === "reading") {
      studioSound.playFalseStart();
    } else {
      studioSound.playBuzzer();
    }
    await buzzRound1(room.code, currentUserId);
  };

  const handlePickOption = async (optIdx: 0 | 1) => {
    if (!currentUserId || !participantCanPickOption) return;
    studioSound.playClick();
    await submitRound1BuzzerOption(room.code, currentUserId, optIdx);
  };

  const sortedForResults = [...room.participants].sort((a, b) => {
    const order = { gold: 0, silver: 1, bronze: 2, general: 3 };
    const oa = a.podiumTier ? order[a.podiumTier] : 4;
    const ob = b.podiumTier ? order[b.podiumTier] : 4;
    if (oa !== ob) return oa - ob;
    return b.score - a.score;
  });

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="studio-glass-gold rounded-3xl p-5 sm:p-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFD700]/20 px-3 py-1 text-xs font-extrabold text-[#FFD700]">
            <Sparkles className="h-3.5 w-3.5" /> ROUND 1 • {gs.r1.questionOf} {r1.questionIdx + 1}/
            {questions.length}
          </span>
          <h2 className="mt-2 text-xl sm:text-2xl font-extrabold text-white">{gs.r1.title}</h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-300">{gs.r1.subtitle}</p>
        </div>

        {isHost && (
          <div className="flex flex-wrap items-center gap-2.5">
            {!r1.finalized && r1.stage === "reading" && (
              <button
                type="button"
                onClick={() => {
                  studioSound.playClick();
                  openRound1OptionsAndBuzzer(room.code);
                }}
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#00E5FF] to-cyan-400 px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#060B19] shadow-[0_0_24px_rgba(0,229,255,0.4)] cursor-pointer"
              >
                <Unlock className="h-4 w-4" />
                <span>{gs.r1.openOptionsBuzzer}</span>
              </button>
            )}

            {!r1.finalized && r1.stage !== "resolved" && hasBots && (
              <button
                type="button"
                onClick={() => {
                  studioSound.playBuzzer();
                  simulateRound1BotBuzz(room.code);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-purple-400/40 bg-purple-500/15 px-3.5 py-2.5 text-xs font-bold text-purple-200 cursor-pointer"
              >
                <Bot className="h-4 w-4" />
                <span>{gs.common.simulateDemo}</span>
              </button>
            )}

            {!r1.finalized && r1.stage === "resolved" && !isLastQuestion && (
              <button
                type="button"
                onClick={() => {
                  studioSound.playClick();
                  nextRound1Question(room.code);
                }}
                className="inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#00E5FF] to-cyan-400 px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#060B19] cursor-pointer"
              >
                <SkipForward className="h-4 w-4" />
                <span>{gs.r1.nextQuestion}</span>
              </button>
            )}

            {!r1.finalized && (r1.stage === "resolved" || isLastQuestion) && (
              <button
                type="button"
                onClick={() => {
                  studioSound.playFanfare();
                  finalizeRound1Podiums(room.code);
                }}
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#FFD700] to-amber-400 px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#060B19] shadow-[0_0_24px_rgba(255,215,0,0.35)] cursor-pointer"
              >
                <Crown className="h-4 w-4" />
                <span>{gs.r1.finalizePodiums}</span>
              </button>
            )}

            {r1.finalized && (
              <button
                type="button"
                onClick={() => {
                  studioSound.playFanfare();
                  setRoomPhase(room.code, "round_2");
                }}
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#00E5FF] to-cyan-400 px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#060B19] shadow-[0_0_24px_rgba(0,229,255,0.35)] cursor-pointer"
              >
                <span>{gs.common.nextRound}: Round 2</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Sequential 1-by-1 Question Card + Buzzer Stage */}
      {!r1.finalized && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <motion.div
            key={currentQ.id}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            className="studio-glass lg:col-span-2 rounded-3xl p-6 sm:p-8 flex flex-col justify-between"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-extrabold text-[#00E5FF]">
                  {gs.r1.questionOf} {r1.questionIdx + 1} / {questions.length}
                </span>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    r1.stage === "reading"
                      ? "bg-amber-500/20 text-amber-200 border border-amber-400/40"
                      : r1.stage === "answering"
                        ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/40"
                        : "bg-cyan-500/20 text-cyan-200 border border-cyan-400/40"
                  }`}
                >
                  {r1.stage === "reading"
                    ? gs.r1.readingPhaseBadge
                    : r1.stage === "answering"
                      ? gs.r1.answeringPhaseBadge
                      : gs.r1.resolvedPhaseBadge}
                </span>
              </div>

              {/* Extra Large Question Text for Participants & Big Screen */}
              <h3 className="mt-5 text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight">
                {currentQ.prompt}
              </h3>
            </div>

            {/* False-start lockout banner */}
            {isFalseStarted && (
              <div className="mt-6 flex items-center gap-3 rounded-2xl border border-rose-500/50 bg-rose-500/15 p-4 text-sm font-bold text-rose-200">
                <AlertTriangle className="h-5 w-5 shrink-0 text-rose-400" />
                <span>{gs.r1.falseStartLockedOut}</span>
              </div>
            )}

            {/* Buzzer Winner Banner */}
            {buzzerWinner && (
              <div className="mt-5 rounded-2xl border border-[#FFD700]/45 bg-[#FFD700]/10 px-4 py-3 flex items-center justify-between">
                <span className="text-sm font-bold text-[#FFD700]">
                  ⚡ {buzzerWinner.avatar} {buzzerWinner.name}
                </span>
                {participantCanPickOption && (
                  <span className="text-xs font-bold text-emerald-300">
                    {gs.r1.chooseOptionPrompt}
                  </span>
                )}
              </div>
            )}

            {/* 2 Options (Hidden during Question Time unless Host/Viewer, and hidden for False-Start players!) */}
            {showOptionsDisplay && !isFalseStarted ? (
              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {currentQ.options.map((opt, optIdx) => {
                  const isPicked = r1.selectedOptionIdx === optIdx;
                  const isCorrectOpt = optIdx === currentQ.correctIndex;
                  const showKey =
                    (isHost && !room.hideHostAnswers) || r1.stage === "resolved";
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={!participantCanPickOption}
                      onClick={() => handlePickOption(optIdx as 0 | 1)}
                      className={`flex items-center justify-between rounded-2xl border-2 px-5 py-4 text-left text-lg sm:text-xl font-extrabold transition-all ${
                        isPicked
                          ? r1.lastCorrect
                            ? "border-emerald-400 bg-emerald-500/25 text-emerald-100"
                            : "border-rose-500 bg-rose-500/25 text-rose-100"
                          : showKey && isCorrectOpt
                            ? "border-emerald-400/60 bg-emerald-500/15 text-emerald-200"
                            : "border-cyan-500/35 bg-[#080F24] text-white"
                      } ${
                        participantCanPickOption
                          ? "hover:border-[#FFD700] hover:bg-[#FFD700]/15 cursor-pointer"
                          : "cursor-default"
                      }`}
                    >
                      <span>{opt}</span>
                      {(isPicked || (showKey && isCorrectOpt)) && (
                        <CheckCircle2 className="h-5 w-5 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              !isFalseStarted && (
                <div className="mt-6 flex items-center gap-2 rounded-2xl border border-dashed border-amber-400/30 bg-amber-500/5 px-4 py-4 text-xs sm:text-sm font-semibold text-amber-200">
                  <Lock className="h-4 w-4 shrink-0" />
                  <span>{gs.r1.questionTimeWarning}</span>
                </div>
              )
            )}
          </motion.div>

          {/* Buzzer Panel */}
          <div className="studio-glass rounded-3xl p-6 flex flex-col items-center justify-center text-center">
            {isHost || isViewer ? (
              <div className="space-y-4 w-full">
                <p className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                  {buzzerWinner
                    ? `${gs.common.buzzLockedBy} ${buzzerWinner.name}`
                    : r1.stage === "reading"
                      ? gs.r1.readingPhaseBadge
                      : gs.r1.answeringPhaseBadge}
                </p>
                {r1.falseStartIds.length > 0 && (
                  <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-left text-xs text-rose-200">
                    <p className="font-bold mb-1">Early Buzz Lockout:</p>
                    {r1.falseStartIds.map((id) => {
                      const p = room.participants.find((item) => item.id === id);
                      return <div key={id}>🚫 {p?.name || id}</div>;
                    })}
                  </div>
                )}
              </div>
            ) : (
              <StudioBuzzer
                disabled={!canBuzz}
                lockedByName={
                  isFalseStarted
                    ? "LOCKED OUT"
                    : buzzerWinner
                      ? `${buzzerWinner.avatar} ${buzzerWinner.name}`
                      : null
                }
                isMyLock={isBuzzerWinner}
                label={gs.common.buzzNow}
                lockedLabel={gs.common.buzzLockedBy}
                spacebarHint={gs.common.spacebarHint}
                onBuzz={handleBuzz}
              />
            )}
          </div>
        </div>
      )}

      {/* Rising Podium Results Reveal */}
      {r1.finalized && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="studio-glass-gold rounded-3xl p-6"
        >
          <h3 className="mb-5 text-center text-lg font-extrabold text-[#FFD700]">
            {gs.r1.podiumResultsTitle}
          </h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 items-end">
            {sortedForResults.map((p, idx) => {
              const tierColors =
                p.podiumTier === "gold"
                  ? "border-[#FFD700] bg-gradient-to-t from-[#FFD700]/30 to-[#0B1328]"
                  : p.podiumTier === "silver"
                    ? "border-slate-300 bg-gradient-to-t from-slate-300/20 to-[#0B1328]"
                    : p.podiumTier === "bronze"
                      ? "border-amber-600 bg-gradient-to-t from-amber-700/25 to-[#0B1328]"
                      : "border-[#00E5FF]/50 bg-gradient-to-t from-[#00E5FF]/15 to-[#0B1328]";
              const bonus = idx === 0 ? 20 : idx === 1 ? 15 : idx === 2 ? 10 : 0;
              return (
                <motion.div
                  key={p.id}
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: idx * 0.12, type: "spring", stiffness: 180 }}
                  className={`flex flex-col justify-between rounded-2xl border-2 p-3 text-center ${tierColors}`}
                >
                  <div>
                    <span className="text-2xl">{p.avatar}</span>
                    <p className="mt-1 truncate text-xs font-extrabold text-white">{p.name}</p>
                    <p className="text-[10px] font-bold uppercase text-cyan-200">
                      {p.podiumTier || "general"}
                    </p>
                  </div>
                  <div className="mt-2 rounded-lg bg-[#060B19]/80 p-1.5 text-[11px]">
                    <div className="text-emerald-300 font-bold">
                      {p.round1CorrectCount ?? 0} ✓ •{" "}
                      {((p.round1TotalMs ?? 0) / 1000).toFixed(1)}s
                    </div>
                    <div className="font-mono font-extrabold text-[#FFD700]">+{bonus} pts</div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}
    </section>
  );
}
