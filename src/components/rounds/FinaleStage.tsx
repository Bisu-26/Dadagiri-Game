"use client";

import React, { useEffect } from "react";
import { motion } from "framer-motion";
import { Crown, Trophy, Flame, RotateCcw, MapPin } from "lucide-react";
import { RoomState } from "@/types/game";
import { useStudio } from "@/context/StudioContext";
import { GAME_STRINGS } from "@/lib/gameI18n";
import { getDistrictLabel } from "@/lib/i18n";
import { setRoomPhase } from "@/lib/roomService";
import { studioSound } from "@/lib/sound";

interface FinaleStageProps {
  room: RoomState;
  isHost: boolean;
}

const CRACKER_ORIGINS = [
  { x: "18%", y: "28%", color: "#FFD700", delay: 0 },
  { x: "82%", y: "26%", color: "#00E5FF", delay: 0.35 },
  { x: "50%", y: "18%", color: "#FF2E54", delay: 0.65 },
  { x: "26%", y: "62%", color: "#10B981", delay: 0.95 },
  { x: "75%", y: "60%", color: "#A855F7", delay: 1.2 },
];

const SPARK_ANGLES = Array.from({ length: 12 }, (_, idx) => (idx * 360) / 12);

const CONFETTI_PIECES = Array.from({ length: 42 }, (_, i) => ({
  id: i,
  left: `${(i * 17 + 5) % 100}%`,
  delay: (i % 8) * 0.16,
  duration: 2.5 + (i % 5) * 0.45,
  color: ["#FFD700", "#00E5FF", "#FF2E54", "#10B981", "#A855F7"][i % 5],
  rotate: (i % 2 === 0 ? 1 : -1) * (200 + i * 25),
}));

export function FinaleStage({ room, isHost }: FinaleStageProps) {
  const { language } = useStudio();
  const gs = GAME_STRINGS[language];

  const ranked = [...room.participants].sort((a, b) => b.score - a.score || a.seatIndex - b.seatIndex);
  const champion = ranked[0];

  useEffect(() => {
    studioSound.playCrackerBurst();
  }, []);

  return (
    <section className="space-y-8">
      {/* Champion Crest with Radial Cracker Bursts & Falling Confetti */}
      {champion && (
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 180 }}
          className="studio-glass-gold relative overflow-hidden rounded-3xl p-8 sm:p-10 text-center"
        >
          {/* Radial Cracker Fireworks Bursts */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {CRACKER_ORIGINS.map((burst, bIdx) => (
              <div key={bIdx} style={{ left: burst.x, top: burst.y }} className="absolute">
                <motion.div
                  initial={{ scale: 0, opacity: 1 }}
                  animate={{ scale: [0, 2.4, 3.1], opacity: [1, 0.7, 0] }}
                  transition={{
                    duration: 1.8,
                    delay: burst.delay,
                    repeat: Infinity,
                    repeatDelay: 0.9,
                  }}
                  style={{ borderColor: burst.color }}
                  className="h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full border-2"
                />
                {SPARK_ANGLES.map((angle) => {
                  const rad = (angle * Math.PI) / 180;
                  const dx = Math.cos(rad) * 110;
                  const dy = Math.sin(rad) * 110;
                  return (
                    <motion.span
                      key={angle}
                      initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                      animate={{ x: dx, y: dy, scale: [1, 1.3, 0], opacity: [1, 1, 0] }}
                      transition={{
                        duration: 1.25,
                        delay: burst.delay,
                        repeat: Infinity,
                        repeatDelay: 1.45,
                        ease: "easeOut",
                      }}
                      style={{ backgroundColor: burst.color }}
                      className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full shadow-[0_0_10px_currentColor]"
                    />
                  );
                })}
              </div>
            ))}

            {/* Confetti Rain */}
            {CONFETTI_PIECES.map((c) => (
              <motion.span
                key={c.id}
                initial={{ y: -30, opacity: 1, rotate: 0 }}
                animate={{ y: 480, opacity: [1, 1, 0], rotate: c.rotate }}
                transition={{
                  duration: c.duration,
                  delay: c.delay,
                  repeat: Infinity,
                  ease: "easeIn",
                }}
                style={{ left: c.left, backgroundColor: c.color }}
                className="absolute top-0 h-3 w-2 rounded-sm"
              />
            ))}
          </div>

          <div className="relative z-10">
            <div className="mx-auto mb-4 h-16 w-16 overflow-hidden rounded-2xl border-2 border-[#FFD700] shadow-[0_0_30px_rgba(255,215,0,0.45)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/dadagiri-logo.jpg"
                alt="Dadagiri Logo"
                className="h-full w-full object-cover"
              />
            </div>

            <span className="inline-flex items-center gap-2 rounded-full bg-[#FFD700] px-5 py-1.5 text-xs font-extrabold uppercase tracking-widest text-[#060B19]">
              <Crown className="h-4 w-4" /> {gs.finale.championBadge}
            </span>

            {/* Giant Winner Avatar */}
            <motion.div
              animate={{ scale: [1, 1.1, 1], y: [0, -8, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
              className="mx-auto mt-6 flex h-28 w-28 items-center justify-center rounded-3xl border-4 border-[#FFD700] bg-gradient-to-br from-[#FFD700]/25 via-[#0D152B] to-[#00E5FF]/20 text-7xl shadow-[0_0_55px_rgba(255,215,0,0.5)]"
            >
              {champion.avatar}
            </motion.div>

            {/* Winner Name */}
            <h2 className="mt-4 text-4xl sm:text-6xl font-extrabold bg-gradient-to-r from-[#FFD700] via-white to-[#00E5FF] bg-clip-text text-transparent drop-shadow-[0_6px_30px_rgba(255,215,0,0.3)]">
              {champion.name}
            </h2>
            <p className="mt-2 inline-flex items-center gap-1.5 text-base font-bold text-cyan-200">
              <MapPin className="h-4 w-4 text-[#00E5FF]" />
              {getDistrictLabel(champion.district, language)}
            </p>

            <div className="mx-auto mt-6 grid max-w-lg grid-cols-3 gap-3">
              <div className="rounded-2xl border border-[#FFD700]/35 bg-[#060B19]/80 p-3">
                <p className="text-[11px] text-slate-400">{gs.finale.totalScore}</p>
                <p className="font-mono text-2xl font-extrabold text-[#FFD700]">
                  {champion.score}
                </p>
              </div>
              <div className="rounded-2xl border border-orange-400/35 bg-[#060B19]/80 p-3">
                <p className="text-[11px] text-slate-400">{gs.finale.hatTricksLabel}</p>
                <p className="font-mono text-2xl font-extrabold text-orange-300">
                  {champion.hatTricks}
                </p>
              </div>
              <div className="rounded-2xl border border-cyan-400/35 bg-[#060B19]/80 p-3">
                <p className="text-[11px] text-slate-400">{gs.finale.bestStreakLabel}</p>
                <p className="font-mono text-2xl font-extrabold text-[#00E5FF]">
                  {champion.bestStreak}
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Full Standings */}
      <div className="studio-glass rounded-3xl p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h3 className="flex items-center gap-2 text-lg font-extrabold text-white">
            <Trophy className="h-5 w-5 text-[#FFD700]" />
            <span>{gs.finale.fullStatsTitle}</span>
          </h3>

          {isHost && (
            <button
              type="button"
              onClick={() => {
                studioSound.playClick();
                setRoomPhase(room.code, "lobby");
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-4 py-2 text-xs font-bold text-cyan-100 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{gs.finale.playAgainLobby}</span>
            </button>
          )}
        </div>

        <div className="space-y-2.5">
          {ranked.map((p, idx) => (
            <div
              key={p.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-500/20 bg-[#080F24] px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm font-extrabold text-[#FFD700]">#{idx + 1}</span>
                <span className="text-2xl">{p.avatar}</span>
                <div>
                  <p className="text-sm font-bold text-white">{p.name}</p>
                  <p className="text-xs text-cyan-200/80">
                    {getDistrictLabel(p.district, language)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-orange-300">
                  <Flame className="h-3.5 w-3.5" /> {p.bestStreak}
                </span>
                <span className="font-mono text-xl font-extrabold text-[#FFD700]">{p.score}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
