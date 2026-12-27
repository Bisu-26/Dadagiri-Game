"use client";

import React, { useEffect } from "react";
import { motion } from "framer-motion";
import { Zap, Lock } from "lucide-react";

interface StudioBuzzerProps {
  disabled: boolean;
  lockedByName?: string | null;
  isMyLock?: boolean;
  label: string;
  lockedLabel: string;
  spacebarHint: string;
  onBuzz: () => void;
}

export function StudioBuzzer({
  disabled,
  lockedByName,
  isMyLock,
  label,
  lockedLabel,
  spacebarHint,
  onBuzz,
}: StudioBuzzerProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== "Space") return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (!disabled) {
        e.preventDefault();
        onBuzz();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [disabled, onBuzz]);

  return (
    <div className="flex flex-col items-center justify-center py-3">
      <div className="relative flex items-center justify-center">
        {/* Shockwave rings when live */}
        {!disabled && !lockedByName && (
          <>
            <motion.span
              animate={{ scale: [1, 1.45], opacity: [0.55, 0] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut" }}
              className="pointer-events-none absolute h-32 w-32 rounded-full border-2 border-rose-500"
            />
            <motion.span
              animate={{ scale: [1, 1.75], opacity: [0.35, 0] }}
              transition={{ duration: 1.4, delay: 0.45, repeat: Infinity, ease: "easeOut" }}
              className="pointer-events-none absolute h-32 w-32 rounded-full border border-[#FFD700]"
            />
          </>
        )}

        <motion.button
          type="button"
          whileTap={disabled ? undefined : { scale: 0.9, y: 4 }}
          whileHover={disabled ? undefined : { scale: 1.04 }}
          disabled={disabled}
          onClick={onBuzz}
          className={`relative flex h-32 w-32 flex-col items-center justify-center rounded-full border-4 font-extrabold transition-all ${
            lockedByName
              ? isMyLock
                ? "border-[#FFD700] bg-gradient-to-b from-amber-400 to-amber-600 text-[#060B19] shadow-[0_0_40px_rgba(255,215,0,0.65)]"
                : "border-slate-600 bg-slate-800/80 text-slate-400 cursor-not-allowed"
              : disabled
                ? "border-slate-700 bg-slate-900/80 text-slate-500 cursor-not-allowed"
                : "border-[#FFD700] bg-gradient-to-b from-rose-500 via-red-600 to-rose-800 text-white shadow-[0_10px_0_#7f1d1d,0_0_45px_rgba(244,63,94,0.65)] cursor-pointer"
          }`}
        >
          {lockedByName ? (
            <>
              <Lock className="h-7 w-7 mb-1" />
              <span className="text-[11px] uppercase tracking-wider px-2 text-center leading-tight">
                {lockedByName}
              </span>
            </>
          ) : (
            <>
              <Zap className="h-8 w-8 mb-1 text-[#FFD700]" />
              <span className="text-xs font-extrabold tracking-wide px-2 text-center">
                {label}
              </span>
            </>
          )}
        </motion.button>
      </div>

      {lockedByName ? (
        <p className="mt-3 text-xs font-bold text-[#FFD700]">
          {lockedLabel} {lockedByName}
        </p>
      ) : (
        <p className="mt-3 text-[11px] text-slate-400">{spacebarHint}</p>
      )}
    </div>
  );
}
