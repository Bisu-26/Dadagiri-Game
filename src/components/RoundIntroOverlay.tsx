"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { RoomPhase } from "@/types/game";
import { useStudio } from "@/context/StudioContext";
import { GAME_STRINGS } from "@/lib/gameI18n";
import { studioSound } from "@/lib/sound";

interface RoundIntroOverlayProps {
  phase: RoomPhase;
}

export function RoundIntroOverlay({ phase }: RoundIntroOverlayProps) {
  const { language, t } = useStudio();
  const gs = GAME_STRINGS[language];
  const prevPhaseRef = useRef<RoomPhase | null>(null);
  const [visiblePhase, setVisiblePhase] = useState<RoomPhase | null>(null);

  useEffect(() => {
    if (prevPhaseRef.current === phase) return;
    prevPhaseRef.current = phase;

    if (phase === "lobby") {
      setVisiblePhase(null);
      return;
    }

    setVisiblePhase(phase);
    studioSound.playFanfare();
    const timer = setTimeout(() => {
      setVisiblePhase((cur) => (cur === phase ? null : cur));
    }, 2600);
    return () => clearTimeout(timer);
  }, [phase]);

  const meta = (() => {
    switch (visiblePhase) {
      case "round_1":
        return {
          badge: "ROUND 01",
          title: t.rounds[0].name,
          desc: gs.r1.subtitle,
          accent: "from-[#FFD700] via-amber-200 to-[#00E5FF]",
        };
      case "round_2":
        return {
          badge: "ROUND 02",
          title: t.rounds[1].name,
          desc: gs.r2.subtitle,
          accent: "from-[#00E5FF] via-white to-[#FFD700]",
        };
      case "round_3":
        return {
          badge: "ROUND 03",
          title: t.rounds[2].name,
          desc: gs.r3.subtitle,
          accent: "from-amber-300 via-[#FFD700] to-orange-400",
        };
      case "round_4":
        return {
          badge: "ROUND 04",
          title: t.rounds[3].name,
          desc: gs.r4.subtitle,
          accent: "from-purple-300 via-fuchsia-200 to-[#00E5FF]",
        };
      case "round_5":
        return {
          badge: "ROUND 05 • FINALE",
          title: t.rounds[4].name,
          desc: gs.r5.subtitle,
          accent: "from-rose-400 via-[#FFD700] to-[#00E5FF]",
        };
      case "finale":
        return {
          badge: "GRAND FINALE",
          title: gs.finale.title,
          desc: t.brandSubtitle,
          accent: "from-[#FFD700] via-white to-[#FFD700]",
        };
      default:
        return null;
    }
  })();

  return (
    <AnimatePresence>
      {visiblePhase && meta && (
        <motion.div
          key={visiblePhase}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setVisiblePhase(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#040814]/92 p-6 backdrop-blur-2xl cursor-pointer"
        >
          {/* Sweeping horizontal light streaks */}
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: "100%" }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
            className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-[#00E5FF]/20 to-transparent skew-x-[-20deg]"
          />

          <motion.div
            initial={{ scale: 0.78, y: 28, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 1.06, opacity: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="relative max-w-3xl text-center"
          >
            <motion.div
              animate={{ rotate: [0, -3, 3, 0], scale: [0.95, 1.05, 1] }}
              transition={{ duration: 1.2 }}
              className="mx-auto mb-5 h-24 w-24 overflow-hidden rounded-3xl border-2 border-[#FFD700] shadow-[0_0_50px_rgba(255,215,0,0.5)]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/dadagiri-logo.jpg"
                alt="Dadagiri Logo"
                className="h-full w-full object-cover"
              />
            </motion.div>

            <span className="inline-flex items-center gap-2 rounded-full border border-[#FFD700]/50 bg-[#FFD700]/15 px-4 py-1.5 font-mono text-xs font-extrabold tracking-[0.22em] text-[#FFD700]">
              <Sparkles className="h-3.5 w-3.5" />
              {meta.badge}
            </span>

            <h2
              className={`mt-4 text-3xl sm:text-5xl lg:text-6xl font-extrabold leading-tight bg-gradient-to-r ${meta.accent} bg-clip-text text-transparent drop-shadow-[0_10px_35px_rgba(0,229,255,0.28)]`}
            >
              {meta.title}
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-sm sm:text-base text-slate-200 leading-relaxed">
              {meta.desc}
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
