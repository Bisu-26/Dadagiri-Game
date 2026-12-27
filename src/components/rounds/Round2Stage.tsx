"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Eye,
  Lock,
  Check,
  X,
  ArrowRight,
  Edit3,
  Bot,
  Sparkles,
  RotateCw,
} from "lucide-react";
import { RoomState } from "@/types/game";
import { useStudio } from "@/context/StudioContext";
import { GAME_STRINGS } from "@/lib/gameI18n";
import {
  editRound2Clue,
  nextRound2Set,
  overrideRound2Player,
  revealNextRound2Clue,
  scoreRound2Set,
  setRoomPhase,
  simulateRound2Bots,
  submitRound2Guess,
} from "@/lib/roomService";
import { studioSound } from "@/lib/sound";

interface Round2StageProps {
  room: RoomState;
  isHost: boolean;
  isViewer?: boolean;
  currentUserId?: string;
}

const CLUE_POINTS = [6, 5, 4, 3, 2, 1];

export function Round2Stage({ room, isHost, isViewer, currentUserId }: Round2StageProps) {
  const { language } = useStudio();
  const gs = GAME_STRINGS[language];
  const r2 = room.round2;
  const currentSet = r2 ? room.questionPack.round2[r2.questionIdx] : undefined;

  const [guessInput, setGuessInput] = useState("");
  const [editingClueIdx, setEditingClueIdx] = useState<number | null>(null);
  const [editingClueText, setEditingClueText] = useState("");

  if (!r2 || !currentSet) return null;

  const myGuess = currentUserId ? r2.guesses[currentUserId] : undefined;
  const alreadyLockedForCurrentClue = Boolean(myGuess?.entries[r2.revealedClues]);
  const hasBots = room.participants.some((p) => p.isBot);

  const handleLockGuess = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUserId || !guessInput.trim() || r2.finalized) return;
    studioSound.playClick();
    await submitRound2Guess(room.code, currentUserId, guessInput);
    setGuessInput("");
  };

  const handleSaveClueEdit = async (idx: number) => {
    if (!editingClueText.trim()) return;
    await editRound2Clue(room.code, idx, editingClueText.trim());
    setEditingClueIdx(null);
    studioSound.playClick();
  };

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="studio-glass-gold rounded-3xl p-5 sm:p-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#00E5FF]/15 px-3 py-1 text-xs font-extrabold text-[#00E5FF]">
            <Sparkles className="h-3.5 w-3.5" /> ROUND 2 • SET {r2.questionIdx + 1}/
            {room.questionPack.round2.length}
          </span>
          <h2 className="mt-2 text-xl sm:text-2xl font-extrabold text-white">{gs.r2.title}</h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-300">{gs.r2.subtitle}</p>
        </div>

        {isHost && (
          <div className="flex flex-wrap items-center gap-2.5">
            {!r2.finalized && hasBots && (
              <button
                type="button"
                onClick={() => {
                  studioSound.playJoin();
                  simulateRound2Bots(room.code);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-purple-400/40 bg-purple-500/15 px-3.5 py-2 text-xs font-bold text-purple-200 cursor-pointer"
              >
                <Bot className="h-4 w-4" />
                <span>{gs.common.simulateDemo}</span>
              </button>
            )}

            {!r2.finalized && r2.revealedClues < 6 && (
              <button
                type="button"
                onClick={() => {
                  studioSound.playClick();
                  revealNextRound2Clue(room.code);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-cyan-400 px-4 py-2.5 text-xs font-extrabold text-[#060B19] cursor-pointer"
              >
                <Eye className="h-4 w-4" />
                <span>
                  {gs.r2.revealNextClue} ({r2.revealedClues + 1}/6)
                </span>
              </button>
            )}

            {!r2.finalized ? (
              <button
                type="button"
                onClick={() => {
                  studioSound.playFanfare();
                  scoreRound2Set(room.code);
                }}
                className="inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#FFD700] to-amber-400 px-4 py-2.5 text-xs font-extrabold text-[#060B19] cursor-pointer"
              >
                <Check className="h-4 w-4" />
                <span>{gs.r2.scoreTossRound}</span>
              </button>
            ) : (
              <>
                {room.questionPack.round2.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      studioSound.playClick();
                      nextRound2Set(room.code);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-4 py-2.5 text-xs font-bold text-cyan-100 cursor-pointer"
                  >
                    <RotateCw className="h-4 w-4" />
                    <span>{gs.r2.nextTossSet}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    studioSound.playFanfare();
                    setRoomPhase(room.code, "round_3");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#00E5FF] to-cyan-400 px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#060B19] cursor-pointer"
                >
                  <span>{gs.common.nextRound}: Round 3</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* 6 Progressive Clue Reveal Strip */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {currentSet.clues.map((clueText, idx) => {
          const clueNum = idx + 1;
          const revealed = clueNum <= r2.revealedClues;
          const pts = CLUE_POINTS[idx];
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0.5, scale: 0.97 }}
              animate={{ opacity: revealed ? 1 : 0.45, scale: revealed ? 1 : 0.98 }}
              className={`rounded-2xl border p-4 transition-all ${
                revealed
                  ? "border-[#00E5FF]/45 bg-[#0B1530]/95 shadow-[0_0_24px_rgba(0,229,255,0.12)]"
                  : "border-white/10 bg-[#070C1B]/70"
              }`}
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="font-mono text-xs font-extrabold text-[#00E5FF]">
                  {gs.r2.clueNumber} #{clueNum}
                  {clueNum === 5 && (
                    <span className="ml-2 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] text-[#FFD700]">
                      {gs.r2.lockFinalByClue5}
                    </span>
                  )}
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="rounded-md bg-[#FFD700]/15 px-2 py-0.5 font-mono text-xs font-bold text-[#FFD700]">
                    +{pts}
                  </span>
                  {isHost && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingClueIdx(idx);
                        setEditingClueText(clueText);
                      }}
                      title={gs.r2.editClue}
                      className="rounded p-1 text-slate-400 hover:text-white cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {editingClueIdx === idx ? (
                <div className="space-y-2">
                  <input
                    value={editingClueText}
                    onChange={(e) => setEditingClueText(e.target.value)}
                    className="w-full rounded-lg border border-cyan-400/40 bg-[#060B19] px-2.5 py-1.5 text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveClueEdit(idx)}
                    className="rounded-lg bg-[#FFD700] px-3 py-1 text-xs font-bold text-[#060B19] cursor-pointer"
                  >
                    {gs.builder.saveQuestion}
                  </button>
                </div>
              ) : revealed || (isHost && !room.hideHostAnswers) ? (
                <p className={`text-lg sm:text-2xl font-extrabold leading-snug ${revealed ? "text-white" : "text-slate-500 italic"}`}>
                  {clueText}
                </p>
              ) : (
                <div className="flex items-center gap-2 py-2 text-xs text-slate-500">
                  <Lock className="h-3.5 w-3.5" />
                  <span>•••••••</span>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Target Answer Banner (Visible to Host unless Big Screen Hide Answers is ON, or to everyone after reveal) */}
      {((isHost && !room.hideHostAnswers) || r2.answerRevealed) && (
        <div className="rounded-2xl border border-emerald-400/40 bg-emerald-500/10 px-5 py-3 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
            {gs.r2.targetAnswer}:
          </span>
          <span className="text-lg font-extrabold text-white">{currentSet.targetAnswer}</span>
        </div>
      )}

      {/* Participant Guess Input (hidden for Host and Screen Viewer) */}
      {!isHost && !isViewer && currentUserId && !r2.finalized && (
        <form onSubmit={handleLockGuess} className="studio-glass rounded-2xl p-5">
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={guessInput}
              disabled={alreadyLockedForCurrentClue}
              onChange={(e) => setGuessInput(e.target.value)}
              placeholder={gs.r2.enterGuessPlaceholder}
              className="flex-1 rounded-xl border border-cyan-500/35 bg-[#060B19] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#00E5FF] focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={alreadyLockedForCurrentClue || !guessInput.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FFD700] to-amber-400 px-5 py-3 text-sm font-extrabold text-[#060B19] disabled:opacity-50 cursor-pointer"
            >
              <Lock className="h-4 w-4" />
              <span>
                {alreadyLockedForCurrentClue
                  ? `${gs.common.locked} (#${r2.revealedClues})`
                  : `${gs.r2.lockGuessForClue} #${r2.revealedClues}`}
              </span>
            </button>
          </div>
          {myGuess && (
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              {Object.entries(myGuess.entries).map(([clueNo, txt]) => (
                <span
                  key={clueNo}
                  className="rounded-lg border border-cyan-500/25 bg-[#080F24] px-2.5 py-1 text-cyan-200"
                >
                  #{clueNo}: <strong>{txt}</strong>
                </span>
              ))}
            </div>
          )}
        </form>
      )}

      {/* Host Live Contestant Deduction Table & Spelling Override */}
      <div className="studio-glass rounded-2xl p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {room.participants.map((p) => {
            const g = r2.guesses[p.id];
            const latestClue = g ? Math.max(0, ...Object.keys(g.entries).map(Number)) : 0;
            const latestText = latestClue > 0 ? g?.entries[latestClue] : "";
            return (
              <div
                key={p.id}
                className="rounded-xl border border-cyan-500/20 bg-[#080F24] p-3.5 flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{p.avatar}</span>
                    <span className="text-sm font-bold text-white">{p.name}</span>
                  </div>
                  <span
                    className={`rounded-md px-2 py-0.5 font-mono text-xs font-extrabold ${
                      g?.matchedAtClue
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    {g?.matchedAtClue
                      ? `${gs.r2.matchedAtClue}${g.matchedAtClue} (+${g.awardedPoints})`
                      : gs.r2.noMatch}
                  </span>
                </div>

                {(isHost || isViewer || r2.answerRevealed) && (
                  <p className="text-xs text-cyan-200">
                    {latestText ? `Clue #${latestClue}: "${latestText}"` : "—"}
                  </p>
                )}

                {isHost && !r2.finalized && (
                  <div className="flex gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => overrideRound2Player(room.code, p.id, "correct")}
                      className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-emerald-500/15 py-1 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500/25 cursor-pointer"
                    >
                      <Check className="h-3 w-3" /> {gs.r2.overrideCorrect}
                    </button>
                    <button
                      type="button"
                      onClick={() => overrideRound2Player(room.code, p.id, "wrong")}
                      className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-rose-500/15 py-1 text-[11px] font-bold text-rose-300 hover:bg-rose-500/25 cursor-pointer"
                    >
                      <X className="h-3 w-3" /> {gs.r2.overrideWrong}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
