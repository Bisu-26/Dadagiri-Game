"use client";

import React, { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Zap,
  Check,
  X,
  Eye,
  SkipForward,
  Trophy,
  Flame,
  Bot,
  Unlock,
  CheckCircle2,
} from "lucide-react";
import { RoomState } from "@/types/game";
import { useStudio } from "@/context/StudioContext";
import { GAME_STRINGS } from "@/lib/gameI18n";
import { StudioBuzzer } from "@/components/StudioBuzzer";
import {
  buzzRound5,
  nextRound5Question,
  openRound5Buzzer,
  revealRound5Answer,
  scoreRound5Answer,
  setRoomPhase,
  submitRound5Option,
} from "@/lib/roomService";
import { studioSound } from "@/lib/sound";

interface Round5StageProps {
  room: RoomState;
  isHost: boolean;
  isViewer?: boolean;
  currentUserId?: string;
}

export function Round5Stage({ room, isHost, isViewer, currentUserId }: Round5StageProps) {
  const { language } = useStudio();
  const gs = GAME_STRINGS[language];
  const r5 = room.round5;
  const totalQs = Math.min(15, room.questionPack.round5.length);
  const question = r5 ? room.questionPack.round5[r5.questionIdx] : undefined;

  useEffect(() => {
    if (r5?.hatTrickBanner) {
      studioSound.playFanfare();
    }
  }, [r5?.hatTrickBanner]);

  if (!r5 || !question) return null;

  const winner = r5.buzzerWinnerId
    ? room.participants.find((p) => p.id === r5.buzzerWinnerId)
    : undefined;
  const hasBots = room.participants.some((p) => p.isBot);
  const isBuzzerWinner = Boolean(currentUserId && r5.buzzerWinnerId === currentUserId);
  const canPickOption = !isHost && !isViewer && isBuzzerWinner && !r5.answerRevealed;

  const handleBotBuzzAndPick = async () => {
    const bots = room.participants.filter((p) => p.isBot);
    if (bots.length === 0 || !r5.buzzerOpen) return;
    const pick = bots[Math.floor(Math.random() * bots.length)];
    studioSound.playBuzzer();
    await buzzRound5(room.code, pick.id);
    const chosenOpt: 0 | 1 =
      Math.random() < 0.7 ? question.correctIndex : ((question.correctIndex === 0 ? 1 : 0) as 0 | 1);
    setTimeout(() => {
      submitRound5Option(room.code, pick.id, chosenOpt);
    }, 600);
  };

  const options = question.options || [question.answer, "—"];

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="studio-glass-gold rounded-3xl p-5 sm:p-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/20 px-3 py-1 text-xs font-extrabold text-rose-300">
            <Zap className="h-3.5 w-3.5" /> ROUND 5 • DEATH OVER DHAMAKA ({r5.questionIdx + 1}/{totalQs})
          </span>
          <h2 className="mt-2 text-xl sm:text-2xl font-extrabold text-white">{gs.r5.title}</h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-300">{gs.r5.subtitle}</p>
        </div>

        {isHost && (
          <button
            type="button"
            onClick={() => {
              studioSound.playFanfare();
              setRoomPhase(room.code, "finale");
            }}
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#FFD700] to-amber-400 px-5 py-3 text-xs sm:text-sm font-extrabold text-[#060B19] shadow-[0_0_24px_rgba(255,215,0,0.4)] cursor-pointer"
          >
            <Trophy className="h-4 w-4" />
            <span>{gs.r5.crownChampion}</span>
          </button>
        )}
      </div>

      {/* COVER DRIVE HAT-TRICK! Celebration Banner */}
      <AnimatePresence>
        {r5.hatTrickBanner && (
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="rounded-3xl border-2 border-[#FFD700] bg-gradient-to-r from-amber-500/30 via-[#FFD700]/25 to-rose-500/30 p-5 text-center shadow-[0_0_50px_rgba(255,215,0,0.45)]"
          >
            <div className="flex items-center justify-center gap-2 text-2xl sm:text-3xl font-extrabold text-[#FFD700]">
              <Flame className="h-8 w-8 text-orange-400" />
              <span>{gs.r5.hatTrickBanner}</span>
              <Flame className="h-8 w-8 text-orange-400" />
            </div>
            <p className="mt-1 text-base font-bold text-white">
              🏏 {r5.hatTrickBanner.participantName} (x{r5.hatTrickBanner.hatTrickCount})
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Question Card + 2-Option Answers + 3D Buzzer */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <motion.div
          key={question.id}
          initial={{ rotateX: 12, opacity: 0 }}
          animate={{ rotateX: 0, opacity: 1 }}
          className="studio-glass lg:col-span-2 rounded-3xl p-6 sm:p-8 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-extrabold text-[#00E5FF]">
                {gs.r5.questionProgress} #{r5.questionIdx + 1} / {totalQs}
              </span>
              <span className="rounded-full bg-[#FFD700]/15 px-3 py-1 font-mono text-xs font-bold text-[#FFD700]">
                +5 / -5 • 🔥x3 = +10
              </span>
            </div>

            {/* Large question prompt for participants & big screen */}
            <h3 className="mt-5 text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight">
              {question.prompt}
            </h3>
          </div>

          {canPickOption && (
            <p className="mt-5 text-sm font-bold text-[#FFD700]">{gs.r5.pickOptionPrompt}</p>
          )}

          {/* 2 Options for Getting Answers from Participants */}
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {options.map((opt, idx) => {
              const isPicked = r5.selectedOptionIdx === idx;
              const isCorrectOpt = idx === question.correctIndex;
              const showCorrectKey =
                (isHost && !room.hideHostAnswers) || r5.answerRevealed;
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={!canPickOption}
                  onClick={() => {
                    if (!currentUserId || !canPickOption) return;
                    studioSound.playClick();
                    submitRound5Option(room.code, currentUserId, idx as 0 | 1);
                  }}
                  className={`flex items-center justify-between rounded-2xl border-2 px-5 py-4 text-left text-lg sm:text-xl font-extrabold transition-all ${
                    isPicked
                      ? isCorrectOpt
                        ? "border-emerald-400 bg-emerald-500/25 text-emerald-100"
                        : "border-rose-500 bg-rose-500/25 text-rose-100"
                      : showCorrectKey && isCorrectOpt
                        ? "border-emerald-400/65 bg-emerald-500/15 text-emerald-200"
                        : "border-cyan-500/35 bg-[#080F24] text-white"
                  } ${
                    canPickOption
                      ? "hover:border-[#FFD700] hover:bg-[#FFD700]/15 cursor-pointer"
                      : "cursor-default"
                  }`}
                >
                  <span>{opt}</span>
                  {(isPicked || (showCorrectKey && isCorrectOpt)) && (
                    <CheckCircle2 className="h-5 w-5 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Host Answer Banner (hidden when Big Screen hideHostAnswers is ON until revealed) */}
          {((isHost && !room.hideHostAnswers) || r5.answerRevealed) && (
            <div className="mt-5 rounded-2xl border border-emerald-400/40 bg-emerald-500/15 p-4">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                {gs.builder.answerLabel}:
              </span>
              <p className="mt-1 text-xl font-extrabold text-white">
                {options[question.correctIndex] || question.answer}
              </p>
            </div>
          )}

          {/* Host Rapid-Fire Controls */}
          {isHost && (
            <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-cyan-500/15 pt-5">
              {!r5.buzzerOpen && !r5.buzzerWinnerId && (
                <button
                  type="button"
                  onClick={() => openRound5Buzzer(room.code)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#00E5FF] px-4 py-2.5 text-xs font-extrabold text-[#060B19] cursor-pointer"
                >
                  <Unlock className="h-4 w-4" />
                  <span>{gs.r5.openBuzzer}</span>
                </button>
              )}

              {r5.buzzerOpen && hasBots && (
                <button
                  type="button"
                  onClick={handleBotBuzzAndPick}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-purple-400/40 bg-purple-500/15 px-3.5 py-2.5 text-xs font-bold text-purple-200 cursor-pointer"
                >
                  <Bot className="h-4 w-4" />
                  <span>{gs.common.simulateDemo}</span>
                </button>
              )}

              {r5.buzzerWinnerId && !r5.answerRevealed && (
                <>
                  <button
                    type="button"
                    onClick={() => scoreRound5Answer(room.code, true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-extrabold text-[#060B19] cursor-pointer"
                  >
                    <Check className="h-4 w-4" />
                    <span>{gs.common.correct} (+5)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => scoreRound5Answer(room.code, false)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500 px-5 py-2.5 text-xs font-extrabold text-white cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                    <span>{gs.common.wrong} (-5)</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => {
                  studioSound.playClick();
                  revealRound5Answer(room.code);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-bold text-slate-200 cursor-pointer"
              >
                <Eye className="h-4 w-4" />
                <span>{gs.r5.revealAnswer}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  studioSound.playClick();
                  nextRound5Question(room.code);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/35 bg-cyan-500/10 px-3.5 py-2.5 text-xs font-bold text-cyan-200 cursor-pointer"
              >
                <SkipForward className="h-4 w-4" />
                <span>{gs.r5.nextRapidQuestion}</span>
              </button>
            </div>
          )}
        </motion.div>

        {/* Tactile 3D Studio Buzzer */}
        <div className="studio-glass rounded-3xl p-6 flex flex-col items-center justify-center text-center">
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
            {r5.buzzerOpen ? gs.r5.buzzerOpenPrompt : gs.r5.firstBuzzerWins}
          </p>

          <StudioBuzzer
            disabled={!r5.buzzerOpen || !currentUserId || isHost || Boolean(isViewer)}
            lockedByName={winner ? `${winner.avatar} ${winner.name}` : null}
            isMyLock={isBuzzerWinner}
            label={gs.common.buzzNow}
            lockedLabel={gs.common.buzzLockedBy}
            spacebarHint={gs.common.spacebarHint}
            onBuzz={() => {
              if (!currentUserId || isHost || isViewer) return;
              studioSound.playBuzzer();
              buzzRound5(room.code, currentUserId);
            }}
          />
        </div>
      </div>
    </section>
  );
}
