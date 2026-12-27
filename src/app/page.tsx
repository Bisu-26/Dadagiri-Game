"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  Crown,
  Users,
  Sparkles,
  ArrowRight,
  Radio,
  Languages,
  ShieldCheck,
  Tv,
  KeyRound,
  Monitor,
} from "lucide-react";
import { StudioBackdrop } from "@/components/StudioBackdrop";
import { StudioHeader } from "@/components/StudioHeader";
import { useStudio } from "@/context/StudioContext";
import { DISTRICT_OPTIONS } from "@/lib/i18n";
import { STUDIO_AVATARS } from "@/types/game";
import { createRoom, getRoom, joinRoom, saveSessionIdentity } from "@/lib/roomService";
import { studioSound } from "@/lib/sound";

function LandingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { language, t } = useStudio();

  // Host Portal state
  const [hostName, setHostName] = useState("");
  const [seasonName, setSeasonName] = useState("");
  const [rejoinCode, setRejoinCode] = useState("");
  const [hostLoading, setHostLoading] = useState(false);
  const [hostError, setHostError] = useState<string | null>(null);

  // Participant Portal state
  const [roomCode, setRoomCode] = useState("");
  const [contestantName, setContestantName] = useState("");
  const [districtId, setDistrictId] = useState("kolkata");
  const [customDistrict, setCustomDistrict] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState(STUDIO_AVATARS[0].emoji);
  const [joinLoading, setJoinLoading] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);

  // Screen Viewer Portal state
  const [viewerCode, setViewerCode] = useState("");
  const [viewerLoading, setViewerLoading] = useState(false);
  const [viewerError, setViewerError] = useState<string | null>(null);

  useEffect(() => {
    const prefill = searchParams.get("join");
    if (prefill) {
      setRoomCode(prefill.toUpperCase().slice(0, 6));
    }
    const viewerPrefill = searchParams.get("viewer");
    if (viewerPrefill) {
      setViewerCode(viewerPrefill.toUpperCase().slice(0, 6));
    }
  }, [searchParams]);

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setHostError(null);
    if (!hostName.trim()) {
      setHostError(t.errors.enterHostName);
      studioSound.playWrong();
      return;
    }

    setHostLoading(true);
    try {
      const room = await createRoom({
        hostName,
        seasonName: seasonName || t.seasonNamePlaceholder,
        language,
      });
      studioSound.playFanfare();
      router.push(`/room/${room.code}?role=host`);
    } catch {
      setHostError(t.errors.roomNotFound);
      studioSound.playWrong();
    } finally {
      setHostLoading(false);
    }
  };

  const handleRejoinHost = async (e: React.FormEvent) => {
    e.preventDefault();
    setHostError(null);
    const cleaned = rejoinCode.trim().toUpperCase();
    if (cleaned.length !== 6) {
      setHostError(t.errors.enterValidCode);
      studioSound.playWrong();
      return;
    }

    setHostLoading(true);
    try {
      const room = await getRoom(cleaned);
      if (!room) {
        setHostError(t.errors.roomNotFound);
        studioSound.playWrong();
        return;
      }
      saveSessionIdentity({
        role: "host",
        roomCode: room.code,
        userId: room.hostId,
        name: room.hostName,
      });
      studioSound.playJoin();
      router.push(`/room/${room.code}?role=host`);
    } finally {
      setHostLoading(false);
    }
  };

  const handleJoinParticipant = async (e: React.FormEvent) => {
    e.preventDefault();
    setJoinError(null);

    const cleanedCode = roomCode.trim().toUpperCase();
    if (cleanedCode.length !== 6) {
      setJoinError(t.errors.enterValidCode);
      studioSound.playWrong();
      return;
    }
    if (!contestantName.trim()) {
      setJoinError(t.errors.enterContestantName);
      studioSound.playWrong();
      return;
    }

    const finalDistrict = districtId === "custom" ? customDistrict.trim() : districtId;
    if (!finalDistrict) {
      setJoinError(t.errors.enterDistrict);
      studioSound.playWrong();
      return;
    }

    setJoinLoading(true);
    try {
      const result = await joinRoom({
        code: cleanedCode,
        name: contestantName,
        district: finalDistrict,
        avatar: selectedAvatar,
      });

      if (!result.ok) {
        setJoinError(result.error === "ROOM_FULL" ? t.errors.roomFull : t.errors.roomNotFound);
        studioSound.playWrong();
        return;
      }

      studioSound.playJoin();
      router.push(`/room/${result.room.code}?role=participant`);
    } finally {
      setJoinLoading(false);
    }
  };

  const handleOpenViewer = async (e: React.FormEvent) => {
    e.preventDefault();
    setViewerError(null);
    const cleaned = viewerCode.trim().toUpperCase();
    if (cleaned.length !== 6) {
      setViewerError(t.errors.enterValidCode);
      studioSound.playWrong();
      return;
    }

    setViewerLoading(true);
    try {
      const room = await getRoom(cleaned);
      if (!room) {
        setViewerError(t.errors.roomNotFound);
        studioSound.playWrong();
        return;
      }
      studioSound.playJoin();
      router.push(`/room/${room.code}?role=viewer`);
    } finally {
      setViewerLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col">
      <StudioBackdrop />
      <StudioHeader />

      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:py-10">
        {/* Hero Broadcast Banner with Dadagiri Logo */}
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-9 text-center"
        >
          <div className="mx-auto mb-4 h-24 w-24 sm:h-28 sm:w-28 overflow-hidden rounded-3xl border-2 border-[#FFD700] shadow-[0_0_45px_rgba(255,215,0,0.35)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/dadagiri-logo.jpg"
              alt="DADAGIRI Unlimited Logo"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="mb-4 inline-flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD700]/40 bg-[#FFD700]/10 px-3.5 py-1 text-xs font-bold tracking-wider text-[#FFD700] shadow-[0_0_20px_rgba(255,215,0,0.16)]">
              <Sparkles className="h-3.5 w-3.5" />
              {t.seasonBadge}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00E5FF]/35 bg-[#00E5FF]/10 px-3.5 py-1 text-xs font-semibold text-cyan-200">
              <Languages className="h-3.5 w-3.5 text-[#00E5FF]" />
              {t.allLanguagesNote}
            </span>
          </div>

          <h1 className="mx-auto max-w-4xl text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            <span className="bg-gradient-to-r from-white via-[#FFD700] to-[#00E5FF] bg-clip-text text-transparent drop-shadow-[0_6px_28px_rgba(0,229,255,0.2)]">
              {t.heroHeadline}
            </span>
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm sm:text-base text-slate-300 leading-relaxed">
            {t.heroSubheadline}
          </p>
        </motion.section>

        {/* Dual-Entry Portals */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
          {/* 1. HOST / QUESTION MASTER PORTAL */}
          <motion.div
            initial={{ opacity: 0, x: -22 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="studio-glass-gold relative overflow-hidden rounded-3xl p-6 sm:p-8 flex flex-col justify-between"
          >
            <div className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full bg-[#FFD700]/12 blur-3xl" />

            <div>
              <div className="mb-5 flex items-center gap-3.5">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FFD700] to-amber-500 text-[#060B19] shadow-[0_0_25px_rgba(255,215,0,0.45)]">
                  <Crown className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#FFD700]">
                    {t.hostPortalTitle}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300 mt-0.5">{t.hostPortalDesc}</p>
                </div>
              </div>

              <form onSubmit={handleCreateRoom} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-amber-200/90">
                    {t.hostNameLabel}
                  </label>
                  <input
                    type="text"
                    value={hostName}
                    onChange={(e) => setHostName(e.target.value)}
                    placeholder={t.hostNamePlaceholder}
                    className="w-full rounded-xl border border-[#FFD700]/30 bg-[#060B19]/80 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#FFD700] focus:outline-none focus:ring-2 focus:ring-[#FFD700]/25"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-amber-200/90">
                    {t.seasonNameLabel}
                  </label>
                  <input
                    type="text"
                    value={seasonName}
                    onChange={(e) => setSeasonName(e.target.value)}
                    placeholder={t.seasonNamePlaceholder}
                    className="w-full rounded-xl border border-[#FFD700]/30 bg-[#060B19]/80 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#FFD700] focus:outline-none focus:ring-2 focus:ring-[#FFD700]/25"
                  />
                </div>

                {hostError && (
                  <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2.5 text-xs font-semibold text-rose-200">
                    {hostError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={hostLoading}
                  className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#FFD700] via-amber-400 to-yellow-300 px-5 py-3.5 text-sm sm:text-base font-extrabold text-[#060B19] shadow-[0_0_28px_rgba(255,215,0,0.35)] transition-all hover:scale-[1.01] hover:shadow-[0_0_38px_rgba(255,215,0,0.55)] disabled:opacity-60 cursor-pointer"
                >
                  <Tv className="h-5 w-5" />
                  <span>{hostLoading ? t.creatingRoom : t.createRoomBtn}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
              </form>
            </div>

            {/* Rejoin existing Host room */}
            <form
              onSubmit={handleRejoinHost}
              className="mt-6 border-t border-[#FFD700]/15 pt-5"
            >
              <p className="mb-2.5 text-xs font-semibold text-amber-200/75">{t.orRejoinHost}</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={rejoinCode}
                  onChange={(e) => setRejoinCode(e.target.value.toUpperCase())}
                  placeholder={t.rejoinRoomCodePlaceholder}
                  className="w-40 flex-1 rounded-xl border border-amber-400/25 bg-[#060B19]/80 px-3.5 py-2.5 font-mono text-sm font-bold uppercase tracking-widest text-[#FFD700] placeholder:font-sans placeholder:tracking-normal placeholder:text-slate-500 focus:border-[#FFD700] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={hostLoading}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#FFD700]/45 bg-[#FFD700]/15 px-4 py-2.5 text-xs sm:text-sm font-bold text-[#FFD700] hover:bg-[#FFD700]/25 transition-colors cursor-pointer"
                >
                  <KeyRound className="h-4 w-4" />
                  <span>{t.rejoinHostBtn}</span>
                </button>
              </div>
            </form>
          </motion.div>

          {/* 2. PARTICIPANT (CONTESTANT) PORTAL */}
          <motion.div
            initial={{ opacity: 0, x: 22 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="studio-glass relative overflow-hidden rounded-3xl p-6 sm:p-8"
          >
            <div className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full bg-[#00E5FF]/14 blur-3xl" />

            <div className="mb-5 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#00E5FF] to-blue-500 text-[#060B19] shadow-[0_0_25px_rgba(0,229,255,0.4)]">
                  <Users className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#00E5FF]">
                    {t.participantPortalTitle}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                    {t.participantPortalDesc}
                  </p>
                </div>
              </div>

              <span className="shrink-0 inline-flex items-center gap-1 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-bold text-cyan-200">
                <ShieldCheck className="h-3.5 w-3.5 text-[#00E5FF]" />
                {t.maxPlayersTag}
              </span>
            </div>

            <form onSubmit={handleJoinParticipant} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cyan-200/90">
                    {t.roomCodeLabel}
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={roomCode}
                    onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                    placeholder={t.roomCodePlaceholder}
                    className="w-full rounded-xl border border-cyan-500/30 bg-[#060B19]/85 px-4 py-3 font-mono text-base font-extrabold uppercase tracking-[0.22em] text-[#00E5FF] placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-500 focus:border-[#00E5FF] focus:outline-none focus:ring-2 focus:ring-[#00E5FF]/25"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cyan-200/90">
                    {t.contestantNameLabel}
                  </label>
                  <input
                    type="text"
                    value={contestantName}
                    onChange={(e) => setContestantName(e.target.value)}
                    placeholder={t.contestantNamePlaceholder}
                    className="w-full rounded-xl border border-cyan-500/30 bg-[#060B19]/85 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#00E5FF] focus:outline-none focus:ring-2 focus:ring-[#00E5FF]/25"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cyan-200/90">
                  {t.districtLabel}
                </label>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <select
                    value={districtId}
                    onChange={(e) => setDistrictId(e.target.value)}
                    className="w-full rounded-xl border border-cyan-500/30 bg-[#060B19]/90 px-3.5 py-3 text-sm text-white focus:border-[#00E5FF] focus:outline-none"
                  >
                    {DISTRICT_OPTIONS.map((d) => (
                      <option key={d.id} value={d.id} className="bg-[#060B19] text-white">
                        {d[language]}
                      </option>
                    ))}
                  </select>

                  {districtId === "custom" && (
                    <input
                      type="text"
                      value={customDistrict}
                      onChange={(e) => setCustomDistrict(e.target.value)}
                      placeholder={t.customDistrictPlaceholder}
                      className="w-full rounded-xl border border-cyan-500/30 bg-[#060B19]/85 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#00E5FF] focus:outline-none"
                    />
                  )}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-cyan-200/90">
                  {t.avatarLabel}
                </label>
                <div className="grid grid-cols-6 gap-2">
                  {STUDIO_AVATARS.map((av) => {
                    const active = selectedAvatar === av.emoji;
                    const handleOpenViewer = async (e: React.FormEvent) => {
    e.preventDefault();
    setViewerError(null);
    const cleaned = viewerCode.trim().toUpperCase();
    if (cleaned.length !== 6) {
      setViewerError(t.errors.enterValidCode);
      studioSound.playWrong();
      return;
    }

    setViewerLoading(true);
    try {
      const room = await getRoom(cleaned);
      if (!room) {
        setViewerError(t.errors.roomNotFound);
        studioSound.playWrong();
        return;
      }
      studioSound.playJoin();
      router.push(`/room/${room.code}?role=viewer`);
    } finally {
      setViewerLoading(false);
    }
  };

  return (
                      <button
                        key={av.id}
                        type="button"
                        onClick={() => {
                          setSelectedAvatar(av.emoji);
                          studioSound.playClick();
                        }}
                        className={`flex h-11 items-center justify-center rounded-xl border text-xl transition-all cursor-pointer ${
                          active
                            ? "border-[#00E5FF] bg-[#00E5FF]/20 scale-105 shadow-[0_0_16px_rgba(0,229,255,0.4)]"
                            : "border-white/10 bg-[#060B19]/70 hover:border-cyan-400/40"
                        }`}
                      >
                        {av.emoji}
                      </button>
                    );
                  })}
                </div>
              </div>

              {joinError && (
                <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2.5 text-xs font-semibold text-rose-200">
                  {joinError}
                </div>
              )}

              <button
                type="submit"
                disabled={joinLoading}
                className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#00E5FF] via-cyan-400 to-sky-400 px-5 py-3.5 text-sm sm:text-base font-extrabold text-[#060B19] shadow-[0_0_28px_rgba(0,229,255,0.35)] transition-all hover:scale-[1.01] hover:shadow-[0_0_38px_rgba(0,229,255,0.55)] disabled:opacity-60 cursor-pointer"
              >
                <Radio className="h-5 w-5" />
                <span>{joinLoading ? t.joiningStage : t.joinStageBtn}</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </form>
          </motion.div>
        </section>

        {/* 3. SCREEN VIEWER / BIG SCREEN PORTAL */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="studio-glass mt-6 rounded-3xl p-5 sm:p-6"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-purple-400/45 bg-purple-500/20 text-purple-200 shadow-[0_0_24px_rgba(168,85,247,0.3)]">
                <Monitor className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-purple-200">
                  {t.viewerPortalTitle}
                </h2>
                <p className="text-xs sm:text-sm text-slate-300">{t.viewerPortalDesc}</p>
              </div>
            </div>

            <form onSubmit={handleOpenViewer} className="flex flex-col sm:flex-row gap-2.5 lg:min-w-[380px]">
              <input
                type="text"
                maxLength={6}
                value={viewerCode}
                onChange={(e) => setViewerCode(e.target.value.toUpperCase())}
                placeholder={t.roomCodePlaceholder}
                className="flex-1 rounded-xl border border-purple-400/35 bg-[#060B19]/85 px-4 py-3 font-mono text-sm font-extrabold uppercase tracking-[0.22em] text-purple-200 placeholder:font-sans placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-500 focus:border-purple-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={viewerLoading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-500 px-5 py-3 text-xs sm:text-sm font-extrabold text-white shadow-[0_0_24px_rgba(168,85,247,0.35)] hover:scale-[1.01] disabled:opacity-60 cursor-pointer"
              >
                <Monitor className="h-4 w-4" />
                <span>{t.viewerJoinBtn}</span>
              </button>
            </form>
          </div>
          {viewerError && (
            <div className="mt-3 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2 text-xs font-semibold text-rose-200">
              {viewerError}
            </div>
          )}
        </motion.section>

        {/* 5-Round Championship Format Strip */}
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.25 }}
          className="mt-10"
        >
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base sm:text-lg font-extrabold tracking-wide text-white flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#FFD700] shadow-[0_0_10px_#FFD700]" />
              {t.roundsShowcaseTitle}
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
            {t.rounds.map((r, idx) => (
              <motion.div
                key={r.id}
                whileHover={{ y: -4 }}
                className="rounded-2xl border border-cyan-500/20 bg-[#0B1329]/80 p-4 backdrop-blur-md flex flex-col justify-between"
              >
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-mono text-xs font-extrabold text-[#00E5FF]">
                      0{idx + 1}
                    </span>
                    <span className="rounded-md bg-[#FFD700]/15 px-2 py-0.5 text-[10px] font-bold text-[#FFD700]">
                      {r.pointsTag}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-white leading-snug">{r.name}</h4>
                  <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">{r.shortDesc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.section>
      </main>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#060B19]" />}>
      <LandingContent />
    </Suspense>
  );
}
