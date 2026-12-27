"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  Copy,
  Check,
  Share2,
  UserPlus,
  Trophy,
  BookOpen,
  Play,
  ArrowLeft,
  Zap,
  Users,
  Crown,
  LogOut,
  EyeOff,
  Eye,
  Monitor,
} from "lucide-react";
import { StudioBackdrop } from "@/components/StudioBackdrop";
import { StudioHeader } from "@/components/StudioHeader";
import { ContestantPodium } from "@/components/ContestantPodium";
import { ScoreboardOverlay } from "@/components/ScoreboardOverlay";
import { QuestionBuilderModal } from "@/components/QuestionBuilderModal";
import { StudioLightFeedback } from "@/components/StudioLightFeedback";
import { RoundIntroOverlay } from "@/components/RoundIntroOverlay";
import { Round1Stage } from "@/components/rounds/Round1Stage";
import { Round2Stage } from "@/components/rounds/Round2Stage";
import { Round3Stage } from "@/components/rounds/Round3Stage";
import { Round4Stage } from "@/components/rounds/Round4Stage";
import { Round5Stage } from "@/components/rounds/Round5Stage";
import { FinaleStage } from "@/components/rounds/FinaleStage";
import { useStudio } from "@/context/StudioContext";
import { GAME_STRINGS } from "@/lib/gameI18n";
import {
  addDemoContestant,
  adjustParticipantScore,
  clearSessionIdentity,
  getSessionIdentity,
  removeParticipant,
  SessionIdentity,
  setHideHostAnswers,
  setRoomPhase,
  setScoreboardOpen,
  subscribeRoom,
  updateQuestionPack,
} from "@/lib/roomService";
import { MAX_PARTICIPANTS, QuestionPack, RoomPhase, RoomState } from "@/types/game";
import { studioSound } from "@/lib/sound";

const PHASE_STEPS: { phase: RoomPhase; short: string }[] = [
  { phase: "lobby", short: "Lobby" },
  { phase: "round_1", short: "R1" },
  { phase: "round_2", short: "R2" },
  { phase: "round_3", short: "R3" },
  { phase: "round_4", short: "R4" },
  { phase: "round_5", short: "R5" },
  { phase: "finale", short: "🏆" },
];

function RoomLobbyContent() {
  const params = useParams<{ code: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { language, t } = useStudio();
  const gs = GAME_STRINGS[language];

  const roomCode = (params?.code || "").toUpperCase();
  const [room, setRoom] = useState<RoomState | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [identity, setIdentity] = useState<SessionIdentity | null>(null);

  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [copiedViewer, setCopiedViewer] = useState(false);
  const [builderOpen, setBuilderOpen] = useState(false);
  const [buzzerRipple, setBuzzerRipple] = useState(false);

  useEffect(() => {
    if (!roomCode) return;
    const saved = getSessionIdentity(roomCode);
    setIdentity(saved);

    const unsubscribe = subscribeRoom(roomCode, (nextRoom) => {
      setRoom(nextRoom);
      setLoaded(true);
    });
    return () => unsubscribe();
  }, [roomCode]);

  const roleParam = searchParams.get("role");
  const isViewer = roleParam === "viewer";
  const isHost =
    !isViewer &&
    (roleParam === "host" ||
      identity?.role === "host" ||
      (Boolean(room) && identity?.userId === room?.hostId));

  const handleCopyCode = async () => {
    if (!room) return;
    await navigator.clipboard.writeText(room.code);
    studioSound.playClick();
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  const handleCopyInvite = async () => {
    if (!room) return;
    const inviteUrl = `${window.location.origin}/?join=${room.code}`;
    await navigator.clipboard.writeText(inviteUrl);
    studioSound.playClick();
    setCopiedInvite(true);
    setTimeout(() => setCopiedInvite(false), 2000);
  };

  const handleCopyViewerLink = async () => {
    if (!room) return;
    const viewerUrl = `${window.location.origin}/?viewer=${room.code}`;
    await navigator.clipboard.writeText(viewerUrl);
    studioSound.playClick();
    setCopiedViewer(true);
    setTimeout(() => setCopiedViewer(false), 2000);
  };

  const handleAddDemo = async () => {
    if (!room || room.participants.length >= MAX_PARTICIPANTS) return;
    const res = await addDemoContestant(room, language);
    if (res.ok) {
      studioSound.playJoin();
    }
  };

  const handleRemoveParticipant = async (id: string) => {
    if (!room) return;
    await removeParticipant(room.code, id);
    studioSound.playClick();
  };

  const handleAdjustScore = async (id: string, delta: number) => {
    if (!room) return;
    await adjustParticipantScore(room.code, id, delta, gs.common.manualPoints);
  };

  const handleToggleScoreboard = async (open: boolean) => {
    if (!room) return;
    studioSound.playClick();
    await setScoreboardOpen(room.code, open);
  };

  const handleToggleHideAnswers = async () => {
    if (!room) return;
    studioSound.playClick();
    await setHideHostAnswers(room.code, !room.hideHostAnswers);
  };

  const handleStartTournament = async () => {
    if (!room || room.participants.length === 0) return;
    await setRoomPhase(room.code, "round_1");
  };

  const handleLeaveRoom = async () => {
    if (room && !isViewer && identity?.role === "participant") {
      await removeParticipant(room.code, identity.userId);
    }
    if (!isViewer) {
      clearSessionIdentity(roomCode);
    }
    studioSound.playClick();
    router.push("/");
  };

  const handleTestBuzzer = () => {
    studioSound.playBuzzer();
    setBuzzerRipple(true);
    setTimeout(() => setBuzzerRipple(false), 600);
  };

  const handleSavePack = async (nextPack: QuestionPack) => {
    if (!room) return;
    await updateQuestionPack(room.code, nextPack);
  };

  if (loaded && !room) {
    return (
      <div className="relative min-h-screen flex flex-col">
        <StudioBackdrop />
        <StudioHeader />
        <main className="relative z-10 mx-auto flex flex-1 max-w-xl flex-col items-center justify-center px-4 text-center">
          <div className="studio-glass rounded-3xl p-8">
            <h1 className="text-2xl font-extrabold text-rose-300">{t.errors.roomNotFound}</h1>
            <p className="mt-2 font-mono text-lg text-slate-300">{roomCode}</p>
            <Link
              href="/"
              className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-[#00E5FF] px-5 py-3 text-sm font-extrabold text-[#060B19]"
            >
              <ArrowLeft className="h-4 w-4" />
              {t.lobby.backToLanding}
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const participantsBySeat = Array.from({ length: MAX_PARTICIPANTS }, (_, seatIdx) =>
    room?.participants.find((p) => p.seatIndex === seatIdx)
  );

  const playerCount = room?.participants.length ?? 0;

  return (
    <div className="relative min-h-screen flex flex-col">
      <StudioBackdrop />
      <StudioHeader roomCode={roomCode} />

      {/* Animated Round Start Title Screen & Green/Red Light Feedback */}
      {room && (
        <>
          <RoundIntroOverlay phase={room.phase} />
          <StudioLightFeedback event={room.feedbackEvent} />
        </>
      )}

      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:py-8 space-y-6">
        {/* Top Stage Control & Room Info Banner */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="studio-glass rounded-3xl p-5 sm:p-6"
        >
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {isViewer ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/50 bg-purple-500/20 px-3 py-1 text-xs font-bold text-purple-200">
                    <Monitor className="h-3.5 w-3.5" />
                    {t.lobby.viewerBadge}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD700]/45 bg-[#FFD700]/15 px-3 py-1 text-xs font-bold text-[#FFD700]">
                    <Crown className="h-3.5 w-3.5" />
                    {isHost ? t.lobby.hostBadge : room?.hostName || "Host"}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-200">
                  <Users className="h-3.5 w-3.5 text-[#00E5FF]" />
                  {playerCount} / {MAX_PARTICIPANTS} {t.lobby.playersSeated}
                </span>
              </div>
              <h1 className="mt-2.5 text-xl sm:text-2xl font-extrabold text-white">
                {room?.seasonName || t.lobby.studioStageTitle}
              </h1>
              {isHost && room?.hideHostAnswers && (
                <p className="mt-1 text-xs font-semibold text-amber-300">
                  👁️‍🗨️ {gs.common.answersHiddenNote}
                </p>
              )}
            </div>

            {/* 6-Char Room Code + Share Buttons */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-3 rounded-2xl border border-[#FFD700]/40 bg-[#060B19]/90 px-4 py-2 shadow-[0_0_24px_rgba(255,215,0,0.12)]">
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-widest text-amber-200/70">
                    {t.lobby.roomCodeTitle}
                  </span>
                  <span className="font-mono text-2xl font-extrabold tracking-[0.22em] text-[#FFD700]">
                    {roomCode}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#FFD700]/35 bg-[#FFD700]/15 px-3 py-2 text-xs font-bold text-[#FFD700] hover:bg-[#FFD700]/25 transition-colors cursor-pointer"
                >
                  {copiedCode ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedCode ? t.lobby.copied : t.lobby.copyCode}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleCopyInvite}
                className="inline-flex items-center gap-2 rounded-2xl border border-[#00E5FF]/35 bg-[#00E5FF]/10 px-3.5 py-3 text-xs font-bold text-[#00E5FF] hover:bg-[#00E5FF]/20 transition-colors cursor-pointer"
              >
                {copiedInvite ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
                <span>{copiedInvite ? t.lobby.inviteCopied : t.lobby.copyInvite}</span>
              </button>

              {isHost && (
                <button
                  type="button"
                  onClick={handleCopyViewerLink}
                  className="inline-flex items-center gap-2 rounded-2xl border border-purple-400/40 bg-purple-500/15 px-3.5 py-3 text-xs font-bold text-purple-200 hover:bg-purple-500/25 transition-colors cursor-pointer"
                >
                  {copiedViewer ? <Check className="h-4 w-4" /> : <Monitor className="h-4 w-4" />}
                  <span>{copiedViewer ? t.lobby.viewerLinkCopied : t.lobby.copyViewerLink}</span>
                </button>
              )}
            </div>
          </div>

          {/* Host Action Deck vs Viewer/Participant Action Deck */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-cyan-500/15 pt-4">
            {isHost ? (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  {room?.phase === "lobby" && (
                    <button
                      type="button"
                      onClick={handleAddDemo}
                      disabled={playerCount >= MAX_PARTICIPANTS}
                      className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/35 bg-cyan-500/10 px-3.5 py-2 text-xs font-bold text-cyan-100 hover:bg-cyan-500/20 disabled:opacity-45 cursor-pointer"
                    >
                      <UserPlus className="h-4 w-4 text-[#00E5FF]" />
                      <span>{t.lobby.addTestContestant}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleToggleScoreboard(true)}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#FFD700]/40 bg-[#FFD700]/10 px-3.5 py-2 text-xs font-bold text-[#FFD700] hover:bg-[#FFD700]/20 cursor-pointer"
                  >
                    <Trophy className="h-4 w-4" />
                    <span>{t.lobby.showScoreboard}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      studioSound.playClick();
                      setBuilderOpen(true);
                    }}
                    className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/35 bg-cyan-500/10 px-3.5 py-2 text-xs font-bold text-cyan-100 hover:bg-cyan-500/20 cursor-pointer"
                  >
                    <BookOpen className="h-4 w-4 text-[#00E5FF]" />
                    <span>{gs.common.questionBuilder}</span>
                  </button>

                  {/* Big Screen Hide Answers Toggle */}
                  <button
                    type="button"
                    onClick={handleToggleHideAnswers}
                    className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                      room?.hideHostAnswers
                        ? "border-amber-400 bg-amber-500/20 text-amber-200"
                        : "border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
                    }`}
                  >
                    {room?.hideHostAnswers ? (
                      <EyeOff className="h-4 w-4 text-amber-300" />
                    ) : (
                      <Eye className="h-4 w-4 text-cyan-300" />
                    )}
                    <span>
                      {room?.hideHostAnswers
                        ? gs.common.showAnswersHost
                        : gs.common.hideAnswersBigScreen}
                    </span>
                  </button>
                </div>

                {/* Round Switcher Pills for Host */}
                <div className="flex flex-wrap items-center gap-2">
                  {room && (
                    <div className="flex items-center rounded-xl border border-white/10 bg-[#060B19]/90 p-1">
                      {PHASE_STEPS.map((step) => {
                        const active = room.phase === step.phase;
                        return (
                          <button
                            key={step.phase}
                            type="button"
                            disabled={playerCount === 0 && step.phase !== "lobby"}
                            onClick={() => {
                              studioSound.playClick();
                              setRoomPhase(room.code, step.phase);
                            }}
                            className={`rounded-lg px-2.5 py-1 font-mono text-xs font-bold transition-all ${
                              active
                                ? "bg-[#FFD700] text-[#060B19]"
                                : "text-slate-300 hover:text-white disabled:opacity-35"
                            } cursor-pointer`}
                          >
                            {step.short}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {room?.phase === "lobby" && (
                    <button
                      type="button"
                      onClick={handleStartTournament}
                      disabled={playerCount === 0}
                      className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#FFD700] to-amber-400 px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#060B19] shadow-[0_0_24px_rgba(255,215,0,0.35)] hover:scale-[1.02] disabled:opacity-45 transition-all cursor-pointer"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      <span>
                        {playerCount === 0
                          ? t.lobby.needAtLeastOnePlayer
                          : t.lobby.startTournament}
                      </span>
                    </button>
                  )}
                </div>
              </>
            ) : isViewer ? (
              <>
                <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-purple-200">
                  <Monitor className="h-4 w-4 text-purple-300" />
                  <span>{t.lobby.viewerModeNote}</span>
                </div>
                <button
                  type="button"
                  onClick={handleLeaveRoom}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>{t.lobby.leaveRoom}</span>
                </button>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-cyan-200">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#00E5FF] animate-ping" />
                  <span>
                    {room?.phase === "lobby" ? t.lobby.waitingForHost : gs.common.yourStageView}
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  {room?.phase === "lobby" && (
                    <button
                      type="button"
                      onClick={handleTestBuzzer}
                      className={`relative inline-flex items-center gap-2 rounded-xl border border-rose-500/45 bg-gradient-to-r from-rose-600/30 to-amber-500/20 px-4 py-2 text-xs sm:text-sm font-bold text-white transition-all cursor-pointer ${
                        buzzerRipple ? "ring-4 ring-rose-500/45 scale-95" : "hover:bg-rose-600/40"
                      }`}
                    >
                      <Zap className="h-4 w-4 text-[#FFD700]" />
                      <span>{t.lobby.testBuzzerSound}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleLeaveRoom}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10 cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>{t.lobby.leaveRoom}</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </motion.section>

        {/* Active Round Stage */}
        {room && room.phase === "round_1" && (
          <Round1Stage
            room={room}
            isHost={isHost}
            isViewer={isViewer}
            currentUserId={identity?.userId}
          />
        )}
        {room && room.phase === "round_2" && (
          <Round2Stage
            room={room}
            isHost={isHost}
            isViewer={isViewer}
            currentUserId={identity?.userId}
          />
        )}
        {room && room.phase === "round_3" && (
          <Round3Stage
            room={room}
            isHost={isHost}
            isViewer={isViewer}
            currentUserId={identity?.userId}
          />
        )}
        {room && room.phase === "round_4" && (
          <Round4Stage
            room={room}
            isHost={isHost}
            isViewer={isViewer}
            currentUserId={identity?.userId}
          />
        )}
        {room && room.phase === "round_5" && (
          <Round5Stage
            room={room}
            isHost={isHost}
            isViewer={isViewer}
            currentUserId={identity?.userId}
          />
        )}
        {room && room.phase === "finale" && <FinaleStage room={room} isHost={isHost} />}

        {/* 6-Podium Virtual Studio Stage (Hidden in Screen Viewer once game starts!) */}
        {(!isViewer || room?.phase === "lobby") && (
          <section aria-label="6-Podium Studio Stage">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {participantsBySeat.map((participant, idx) => (
                <ContestantPodium
                  key={participant?.id || `empty-seat-${idx}`}
                  seatIndex={idx}
                  participant={participant}
                  isCurrentUser={Boolean(
                    !isViewer && participant && identity?.userId === participant.id
                  )}
                  isHost={isHost}
                  scoreboardOpen={room?.scoreboardOpen}
                  onRemove={isHost && room?.phase === "lobby" ? handleRemoveParticipant : undefined}
                  onAdjustScore={isHost ? handleAdjustScore : undefined}
                />
              ))}
            </div>
          </section>
        )}
      </main>

      {room && (
        <>
          <ScoreboardOverlay
            open={room.scoreboardOpen}
            isHost={isHost}
            onClose={() => handleToggleScoreboard(false)}
            participants={room.participants}
            seasonName={room.seasonName}
          />
          {isHost && (
            <QuestionBuilderModal
              open={builderOpen}
              onClose={() => setBuilderOpen(false)}
              pack={room.questionPack}
              onSavePack={handleSavePack}
            />
          )}
        </>
      )}
    </div>
  );
}

export default function RoomLobbyPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#060B19]" />}>
      <RoomLobbyContent />
    </Suspense>
  );
}
