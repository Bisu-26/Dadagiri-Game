"use client";

import React from "react";
import { motion } from "framer-motion";
import { Crown, EyeOff, MapPin, Sparkles, UserPlus, X } from "lucide-react";
import { Participant } from "@/types/game";
import { useStudio } from "@/context/StudioContext";
import { getDistrictLabel } from "@/lib/i18n";
import { GAME_STRINGS } from "@/lib/gameI18n";

interface ContestantPodiumProps {
  seatIndex: number;
  participant?: Participant;
  isCurrentUser?: boolean;
  isHost?: boolean;
  scoreboardOpen?: boolean;
  onRemove?: (id: string) => void;
  onAdjustScore?: (id: string, delta: number) => void;
}

export function ContestantPodium({
  seatIndex,
  participant,
  isCurrentUser,
  isHost,
  scoreboardOpen,
  onRemove,
  onAdjustScore,
}: ContestantPodiumProps) {
  const { language, t } = useStudio();
  const gs = GAME_STRINGS[language];
  const canSeePoints = Boolean(isHost || isCurrentUser || scoreboardOpen);

  const tierStyles = (() => {
    switch (participant?.podiumTier) {
      case "gold":
        return {
          border: "border-[#FFD700]/70",
          glow: "shadow-[0_0_35px_rgba(255,215,0,0.28)]",
          pedestal: "from-[#FFD700]/35 via-amber-500/15 to-transparent",
          badge: "bg-[#FFD700] text-[#060B19]",
          label: t.lobby.podiumTiers.gold,
        };
      case "silver":
        return {
          border: "border-slate-300/60",
          glow: "shadow-[0_0_28px_rgba(226,232,240,0.2)]",
          pedestal: "from-slate-300/25 via-slate-400/10 to-transparent",
          badge: "bg-slate-200 text-[#060B19]",
          label: t.lobby.podiumTiers.silver,
        };
      case "bronze":
        return {
          border: "border-amber-600/65",
          glow: "shadow-[0_0_28px_rgba(205,127,50,0.25)]",
          pedestal: "from-amber-700/30 via-orange-900/10 to-transparent",
          badge: "bg-amber-600 text-white",
          label: t.lobby.podiumTiers.bronze,
        };
      default:
        return {
          border: participant ? "border-[#00E5FF]/45" : "border-cyan-500/15",
          glow: participant
            ? "shadow-[0_0_30px_rgba(0,229,255,0.16)]"
            : "shadow-[0_12px_30px_rgba(0,0,0,0.45)]",
          pedestal: participant
            ? "from-[#00E5FF]/25 via-cyan-900/10 to-transparent"
            : "from-slate-800/30 to-transparent",
          badge: "bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/40",
          label: t.lobby.podiumTiers.general,
        };
    }
  })();

  if (!participant) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: seatIndex * 0.06 }}
        className="relative flex flex-col justify-between rounded-2xl border border-dashed border-cyan-500/20 bg-[#0D152B]/45 p-5 backdrop-blur-md min-h-[210px]"
      >
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs font-semibold tracking-wider text-cyan-300/50">
            {t.lobby.seatLabel} #{seatIndex + 1}
          </span>
          <span className="h-2 w-2 rounded-full bg-slate-600" />
        </div>

        <div className="my-auto flex flex-col items-center justify-center py-4 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-500/20 bg-cyan-500/5 text-cyan-400/40">
            <UserPlus className="h-6 w-6" />
          </div>
          <p className="text-xs font-medium text-slate-400">{t.lobby.waitingSeat}</p>
        </div>

        <div className="h-2 w-full rounded-full bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent" />
      </motion.div>
    );
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 28, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 220, damping: 20 }}
      className={`relative overflow-hidden rounded-2xl border ${tierStyles.border} ${tierStyles.glow} bg-gradient-to-b from-[#111D3B]/95 to-[#070C1B]/95 p-5 backdrop-blur-xl min-h-[210px] flex flex-col justify-between`}
    >
      {/* Top spotlight beam inside podium */}
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b ${tierStyles.pedestal}`}
      />

      {/* Top row: Seat number, badges, host remove */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-xs font-bold tracking-wider text-cyan-200/80">
            #{seatIndex + 1}
          </span>
          {isCurrentUser && (
            <span className="rounded-full bg-[#FFD700] px-2 py-0.5 text-[10px] font-extrabold text-[#060B19]">
              {t.lobby.youBadge}
            </span>
          )}
          {participant.isBot && (
            <span className="rounded-full border border-purple-400/40 bg-purple-500/20 px-2 py-0.5 text-[10px] font-bold text-purple-200">
              {t.lobby.botBadge}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#10B981]" />
          </span>
          {isHost && onRemove && (
            <button
              type="button"
              onClick={() => onRemove(participant.id)}
              title={t.lobby.removeContestant}
              className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-1 text-rose-300 hover:bg-rose-500/25 transition-colors cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Center Avatar + Name + District */}
      <div className="relative z-10 my-3 flex items-center gap-3.5">
        <motion.div
          animate={{ y: [0, -3, 0] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
          className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#00E5FF]/40 bg-gradient-to-br from-[#172852] to-[#080F24] text-3xl shadow-[0_0_24px_rgba(0,229,255,0.2)]"
        >
          {participant.avatar}
          {participant.podiumTier === "gold" && (
            <Crown className="absolute -top-2.5 -right-2 h-5 w-5 text-[#FFD700] drop-shadow" />
          )}
        </motion.div>

        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-bold text-white">{participant.name}</h3>
          <div className="mt-1 inline-flex max-w-full items-center gap-1 rounded-full border border-cyan-400/25 bg-cyan-500/10 px-2.5 py-0.5 text-xs font-medium text-cyan-200">
            <MapPin className="h-3 w-3 shrink-0 text-[#00E5FF]" />
            <span className="truncate">{getDistrictLabel(participant.district, language)}</span>
          </div>
        </div>
      </div>

      {/* Bottom 3D Podium Score Bar */}
      <div className="relative z-10 flex items-center justify-between rounded-xl border border-white/10 bg-[#060B19]/80 px-3.5 py-2">
        <div className="flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-[#FFD700]" />
          <span className="text-[11px] font-medium text-slate-300">
            {participant.podiumTier ? tierStyles.label : t.lobby.podiumTiers.unassigned}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {participant.streak > 0 && (
            <span className="rounded-md bg-orange-500/20 px-1.5 py-0.5 text-[11px] font-bold text-orange-300">
              🔥 x{participant.streak}
            </span>
          )}
          {isHost && onAdjustScore && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onAdjustScore(participant.id, -5)}
                className="rounded bg-rose-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-rose-300 hover:bg-rose-500/35 cursor-pointer"
              >
                -5
              </button>
              <button
                type="button"
                onClick={() => onAdjustScore(participant.id, 5)}
                className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300 hover:bg-emerald-500/35 cursor-pointer"
              >
                +5
              </button>
            </div>
          )}
          {canSeePoints ? (
            <span className="font-mono text-lg font-extrabold text-[#FFD700]">
              {participant.score}
            </span>
          ) : (
            <span
              title={gs.common.scoreHiddenLabel}
              className="inline-flex items-center gap-1 font-mono text-xs font-bold text-slate-500"
            >
              <EyeOff className="h-3.5 w-3.5" />
              <span>•••</span>
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
