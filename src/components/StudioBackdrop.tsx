"use client";

import React from "react";
import { motion } from "framer-motion";

export function StudioBackdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
      {/* Radial deep arena glow */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 55% at 50% 0%, rgba(0, 229, 255, 0.14), transparent 65%), radial-gradient(ellipse 65% 45% at 50% 100%, rgba(255, 215, 0, 0.08), transparent 70%), #060B19",
        }}
      />

      {/* Left sweeping cyan stadium spotlight */}
      <div
        className="animate-beam-left absolute -top-24 left-[12%] h-[115vh] w-[280px] origin-top blur-2xl"
        style={{
          background:
            "linear-gradient(180deg, rgba(0, 229, 255, 0.28) 0%, rgba(0, 229, 255, 0.05) 55%, transparent 90%)",
          clipPath: "polygon(35% 0%, 65% 0%, 100% 100%, 0% 100%)",
        }}
      />

      {/* Right sweeping gold stadium spotlight */}
      <div
        className="animate-beam-right absolute -top-24 right-[12%] h-[115vh] w-[280px] origin-top blur-2xl"
        style={{
          background:
            "linear-gradient(180deg, rgba(255, 215, 0, 0.22) 0%, rgba(255, 215, 0, 0.04) 55%, transparent 90%)",
          clipPath: "polygon(35% 0%, 65% 0%, 100% 100%, 0% 100%)",
        }}
      />

      {/* Center studio halo */}
      <motion.div
        animate={{ opacity: [0.35, 0.65, 0.35], scale: [0.96, 1.04, 0.96] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="absolute left-1/2 top-24 -translate-x-1/2 h-[340px] w-[640px] rounded-full blur-[110px]"
        style={{
          background:
            "radial-gradient(circle, rgba(0, 229, 255, 0.16) 0%, rgba(255, 215, 0, 0.08) 55%, transparent 75%)",
        }}
      />

      {/* Perspective studio stage floor */}
      <div className="absolute bottom-0 left-[-15%] right-[-15%] h-[280px] overflow-hidden opacity-60">
        <div className="studio-floor-grid h-full w-full" />
      </div>
    </div>
  );
}
