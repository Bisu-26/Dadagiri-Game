"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, XCircle } from "lucide-react";
import { FeedbackEvent } from "@/types/game";
import { useStudio } from "@/context/StudioContext";
import { GAME_STRINGS } from "@/lib/gameI18n";
import { studioSound } from "@/lib/sound";

interface StudioLightFeedbackProps {
  event?: FeedbackEvent | null;
}

export function StudioLightFeedback({ event }: StudioLightFeedbackProps) {
  const { language } = useStudio();
  const gs = GAME_STRINGS[language];
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    if (!event) return;
    // Ignore stale events older than 4 seconds on page reload
    if (Date.now() - event.timestamp > 4000) return;

    setActiveId(event.id);
    if (event.type === "correct") {
      studioSound.playCorrect();
    } else {
      studioSound.playWrong();
    }

    const timer = setTimeout(() => {
      setActiveId((cur) => (cur === event.id ? null : cur));
    }, 1700);
    return () => clearTimeout(timer);
  }, [event]);

  const show = Boolean(event && activeId === event.id);
  const isCorrect = event?.type === "correct";

  return (
    <AnimatePresence>
      {show && event && (
        <motion.div
          key={event.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center"
        >
          {/* Full-studio Emerald Green or Crimson Red light pulse */}
          <motion.div
            initial={{ opacity: 0.85 }}
            animate={{ opacity: [0.85, 0.35, 0.7, 0] }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="absolute inset-0"
            style={{
              background: isCorrect
                ? "radial-gradient(circle at center, rgba(16, 185, 129, 0.48) 0%, rgba(16, 185, 129, 0.16) 55%, transparent 85%)"
                : "radial-gradient(circle at center, rgba(255, 46, 84, 0.5) 0%, rgba(255, 46, 84, 0.18) 55%, transparent 85%)",
              boxShadow: isCorrect
                ? "inset 0 0 110px rgba(16, 185, 129, 0.75)"
                : "inset 0 0 110px rgba(255, 46, 84, 0.75)",
            }}
          />

          {/* Center Badge */}
          <motion.div
            initial={{ scale: 0.75, y: 20 }}
            animate={
              isCorrect
                ? { scale: [0.85, 1.08, 1], y: 0 }
                : { scale: 1, x: [0, -14, 14, -10, 10, 0] }
            }
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ duration: 0.45 }}
            className={`relative flex flex-col items-center rounded-3xl border-2 px-8 py-6 backdrop-blur-xl ${
              isCorrect
                ? "border-emerald-400 bg-emerald-950/90 text-emerald-200 shadow-[0_0_55px_rgba(16,185,129,0.65)]"
                : "border-rose-500 bg-rose-950/90 text-rose-200 shadow-[0_0_55px_rgba(255,46,84,0.65)]"
            }`}
          >
            {isCorrect ? (
              <CheckCircle2 className="h-14 w-14 text-emerald-400 mb-2" />
            ) : (
              <XCircle className="h-14 w-14 text-rose-400 mb-2" />
            )}
            <p className="text-xl sm:text-2xl font-extrabold tracking-wide text-white">
              {isCorrect ? gs.common.rightAnswerFlash : gs.common.wrongAnswerFlash}
            </p>
            <p className="mt-1 text-sm font-bold">
              {event.participantName}
              {event.delta !== 0 && (
                <span className="ml-2 font-mono text-lg">
                  {event.delta > 0 ? `+${event.delta}` : event.delta}
                </span>
              )}
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
