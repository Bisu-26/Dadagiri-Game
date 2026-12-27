import {
  doc,
  getDoc,
  setDoc,
  onSnapshot,
  runTransaction,
} from "firebase/firestore";
import { ref, set } from "firebase/database";
import {
  AppLanguage,
  FeedbackEvent,
  MAX_PARTICIPANTS,
  Participant,
  PodiumTier,
  QuestionPack,
  RoomPhase,
  RoomState,
  STUDIO_AVATARS,
} from "@/types/game";
import { ensureAnonymousAuth, getFirebaseClients, isFirebaseConfigured } from "@/lib/firebase";
import { getStarterQuestionPack } from "@/lib/starterPack";
import { DISTRICT_OPTIONS } from "@/lib/i18n";

const ROOM_STORAGE_PREFIX = "dadagiri_room_";
const SESSION_STORAGE_KEY = "dadagiri_session_identity";
const CHANNEL_NAME = "dadagiri_studio_sync_v1";

const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateRoomCode(): string {
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  }
  return code;
}

export function generateId(prefix = "id"): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

function makeFeedback(
  type: "correct" | "wrong",
  participantName: string,
  delta: number
): FeedbackEvent {
  return {
    id: generateId("fb"),
    type,
    participantName,
    delta,
    timestamp: Date.now(),
  };
}

function normalizeAnswerText(val: string): string {
  return val
    .normalize("NFC")
    .trim()
    .toLowerCase()
    .replace(/[.,/#!$%^&*;:{}=\-_`~()'"?।|]/g, " ")
    .replace(/\s+/g, " ");
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

export function isAnswerMatch(guess: string, target: string, aliases: string[] = []): boolean {
  const normGuess = normalizeAnswerText(guess);
  if (!normGuess) return false;
  const candidates = [target, ...aliases].map(normalizeAnswerText).filter(Boolean);
  for (const cand of candidates) {
    if (normGuess === cand) return true;
    if (cand.length >= 5 && normGuess.length >= 4) {
      const dist = levenshtein(normGuess, cand);
      const maxTolerance = cand.length >= 9 ? 2 : 1;
      if (dist <= maxTolerance) return true;
    }
  }
  return false;
}

export interface SessionIdentity {
  role: "host" | "participant";
  roomCode: string;
  userId: string;
  name: string;
}

export function saveSessionIdentity(identity: SessionIdentity) {
  if (typeof window === "undefined") return;
  localStorage.setItem(`${SESSION_STORAGE_KEY}_${identity.roomCode}`, JSON.stringify(identity));
}

export function getSessionIdentity(roomCode: string): SessionIdentity | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(`${SESSION_STORAGE_KEY}_${roomCode.toUpperCase()}`);
    return raw ? (JSON.parse(raw) as SessionIdentity) : null;
  } catch {
    return null;
  }
}

export function clearSessionIdentity(roomCode: string) {
  if (typeof window === "undefined") return;
  localStorage.removeItem(`${SESSION_STORAGE_KEY}_${roomCode.toUpperCase()}`);
}

function broadcastLocalRoom(room: RoomState) {
  if (typeof window === "undefined") return;
  localStorage.setItem(`${ROOM_STORAGE_PREFIX}${room.code}`, JSON.stringify(room));
  if (typeof BroadcastChannel !== "undefined") {
    const ch = new BroadcastChannel(CHANNEL_NAME);
    ch.postMessage({ type: "ROOM_UPDATED", code: room.code, room });
    ch.close();
  }
}

function readLocalRoom(code: string): RoomState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(`${ROOM_STORAGE_PREFIX}${code.toUpperCase()}`);
    return raw ? (JSON.parse(raw) as RoomState) : null;
  } catch {
    return null;
  }
}

export async function createRoom(params: {
  hostName: string;
  seasonName: string;
  language: AppLanguage;
}): Promise<RoomState> {
  const code = generateRoomCode();
  const firebaseClients = getFirebaseClients();
  let hostId = generateId("host");

  if (firebaseClients) {
    const uid = await ensureAnonymousAuth();
    if (uid) hostId = uid;
  }

  const now = Date.now();
  const room: RoomState = {
    code,
    seasonName: params.seasonName.trim() || "দাদাগিরি আনলিমিটেড — মেগা সিজন",
    hostId,
    hostName: params.hostName.trim(),
    language: params.language,
    phase: "lobby",
    maxPlayers: MAX_PARTICIPANTS,
    scoreboardOpen: false,
    hideHostAnswers: false,
    feedbackEvent: null,
    createdAt: now,
    updatedAt: now,
    participants: [],
    questionPack: getStarterQuestionPack(params.language),
    scoreLogs: [],
    syncMode: firebaseClients ? "firebase" : "local",
  };

  if (firebaseClients) {
    await setDoc(doc(firebaseClients.db, "rooms", code), room);
    if (firebaseClients.rtdb) {
      await set(ref(firebaseClients.rtdb, `rooms/${code}/status`), {
        phase: room.phase,
        updatedAt: now,
      });
    }
  }

  broadcastLocalRoom(room);
  saveSessionIdentity({
    role: "host",
    roomCode: code,
    userId: hostId,
    name: room.hostName,
  });

  return room;
}

export async function getRoom(code: string): Promise<RoomState | null> {
  const normalized = code.trim().toUpperCase();
  if (!normalized || normalized.length !== 6) return null;

  const firebaseClients = getFirebaseClients();
  if (firebaseClients) {
    await ensureAnonymousAuth();
    const snap = await getDoc(doc(firebaseClients.db, "rooms", normalized));
    if (snap.exists()) {
      return snap.data() as RoomState;
    }
  }

  return readLocalRoom(normalized);
}

export type JoinRoomResult =
  | { ok: true; room: RoomState; participant: Participant }
  | { ok: false; error: "ROOM_NOT_FOUND" | "ROOM_FULL" };

export async function joinRoom(params: {
  code: string;
  name: string;
  district: string;
  avatar: string;
  isBot?: boolean;
}): Promise<JoinRoomResult> {
  const normalized = params.code.trim().toUpperCase();
  const firebaseClients = getFirebaseClients();
  let userId = generateId(params.isBot ? "bot" : "player");

  if (firebaseClients && !params.isBot) {
    const uid = await ensureAnonymousAuth();
    if (uid) userId = uid;
  }

  const buildParticipant = (existing: Participant[]): Participant | null => {
    if (existing.length >= MAX_PARTICIPANTS) return null;
    const occupiedSeats = new Set(existing.map((p) => p.seatIndex));
    let seatIndex = 0;
    while (occupiedSeats.has(seatIndex) && seatIndex < MAX_PARTICIPANTS) {
      seatIndex++;
    }
    return {
      id: userId,
      name: params.name.trim(),
      district: params.district.trim(),
      avatar: params.avatar,
      seatIndex,
      score: 0,
      podiumTier: null,
      streak: 0,
      bestStreak: 0,
      hatTricks: 0,
      isBot: Boolean(params.isBot),
      connected: true,
      joinedAt: Date.now(),
    };
  };

  if (firebaseClients) {
    const roomRef = doc(firebaseClients.db, "rooms", normalized);
    let createdParticipant: Participant | null = null;
    let updatedRoom: RoomState | null = null;
    let errorReason: "ROOM_NOT_FOUND" | "ROOM_FULL" | null = null;

    await runTransaction(firebaseClients.db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) {
        errorReason = "ROOM_NOT_FOUND";
        return;
      }
      const roomData = snap.data() as RoomState;
      const candidate = buildParticipant(roomData.participants || []);
      if (!candidate) {
        errorReason = "ROOM_FULL";
        return;
      }
      createdParticipant = candidate;
      updatedRoom = {
        ...roomData,
        updatedAt: Date.now(),
        participants: [...(roomData.participants || []), candidate],
      };
      tx.set(roomRef, updatedRoom);
    });

    if (errorReason) {
      return { ok: false, error: errorReason };
    }
    if (updatedRoom && createdParticipant) {
      if (!params.isBot) {
        saveSessionIdentity({
          role: "participant",
          roomCode: normalized,
          userId: (createdParticipant as Participant).id,
          name: (createdParticipant as Participant).name,
        });
      }
      broadcastLocalRoom(updatedRoom);
      return { ok: true, room: updatedRoom, participant: createdParticipant };
    }
  }

  const localRoom = readLocalRoom(normalized);
  if (!localRoom) {
    return { ok: false, error: "ROOM_NOT_FOUND" };
  }
  const participant = buildParticipant(localRoom.participants);
  if (!participant) {
    return { ok: false, error: "ROOM_FULL" };
  }

  const nextRoom: RoomState = {
    ...localRoom,
    updatedAt: Date.now(),
    participants: [...localRoom.participants, participant],
  };
  broadcastLocalRoom(nextRoom);

  if (!params.isBot) {
    saveSessionIdentity({
      role: "participant",
      roomCode: normalized,
      userId: participant.id,
      name: participant.name,
    });
  }

  return { ok: true, room: nextRoom, participant };
}

const DEMO_CONTESTANTS: Record<AppLanguage, { name: string; districtId: string; avatar: string }[]> = {
  bn: [
    { name: "অনির্বাণ সেন", districtId: "kolkata", avatar: "🐯" },
    { name: "শ্রেয়া চ্যাটার্জি", districtId: "howrah", avatar: "🪷" },
    { name: "সৌম্যজিৎ বসু", districtId: "darjeeling", avatar: "🦅" },
    { name: "তৃষা মণ্ডল", districtId: "hooghly", avatar: "🌟" },
    { name: "রাহুল মুখার্জি", districtId: "bardhaman", avatar: "🏏" },
    { name: "মৌমিতা রায়", districtId: "nadia", avatar: "👑" },
  ],
  en: [
    { name: "Anirban Sen", districtId: "kolkata", avatar: "🐯" },
    { name: "Shreya Chatterjee", districtId: "howrah", avatar: "🪷" },
    { name: "Soumyajit Basu", districtId: "darjeeling", avatar: "🦅" },
    { name: "Trisha Mondal", districtId: "hooghly", avatar: "🌟" },
    { name: "Rahul Mukherjee", districtId: "bardhaman", avatar: "🏏" },
    { name: "Moumita Roy", districtId: "nadia", avatar: "👑" },
  ],
  hi: [
    { name: "अनिर्बान सेन", districtId: "kolkata", avatar: "🐯" },
    { name: "श्रेया चटर्जी", districtId: "howrah", avatar: "🪷" },
    { name: "सौम्यजीत बसु", districtId: "darjeeling", avatar: "🦅" },
    { name: "तृषा मंडल", districtId: "hooghly", avatar: "🌟" },
    { name: "राहुल मुखर्जी", districtId: "bardhaman", avatar: "🏏" },
    { name: "मौमिता रॉय", districtId: "nadia", avatar: "👑" },
  ],
};

export async function addDemoContestant(room: RoomState, lang: AppLanguage): Promise<JoinRoomResult> {
  const pool = DEMO_CONTESTANTS[lang] || DEMO_CONTESTANTS.bn;
  const usedNames = new Set(room.participants.map((p) => p.name));
  const pick = pool.find((d) => !usedNames.has(d.name)) || {
    name: `Contestant #${room.participants.length + 1}`,
    districtId: DISTRICT_OPTIONS[room.participants.length % (DISTRICT_OPTIONS.length - 1)].id,
    avatar: STUDIO_AVATARS[room.participants.length % STUDIO_AVATARS.length].emoji,
  };

  return joinRoom({
    code: room.code,
    name: pick.name,
    district: pick.districtId,
    avatar: pick.avatar,
    isBot: true,
  });
}

async function mutateRoom(
  code: string,
  updater: (room: RoomState) => RoomState
): Promise<RoomState | null> {
  const normalized = code.trim().toUpperCase();
  const firebaseClients = getFirebaseClients();

  if (firebaseClients) {
    const roomRef = doc(firebaseClients.db, "rooms", normalized);
    let updated: RoomState | null = null;
    await runTransaction(firebaseClients.db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      updated = updater(snap.data() as RoomState);
      tx.set(roomRef, updated);
    });
    if (updated) {
      broadcastLocalRoom(updated);
      return updated;
    }
  }

  const localRoom = readLocalRoom(normalized);
  if (!localRoom) return null;
  const next = updater(localRoom);
  broadcastLocalRoom(next);
  return next;
}

export async function removeParticipant(code: string, participantId: string) {
  return mutateRoom(code, (room) => ({
    ...room,
    updatedAt: Date.now(),
    participants: room.participants.filter((p) => p.id !== participantId),
  }));
}

export async function setScoreboardOpen(code: string, open: boolean) {
  return mutateRoom(code, (room) => ({
    ...room,
    updatedAt: Date.now(),
    scoreboardOpen: open,
  }));
}

export async function setHideHostAnswers(code: string, hide: boolean) {
  return mutateRoom(code, (room) => ({
    ...room,
    updatedAt: Date.now(),
    hideHostAnswers: hide,
  }));
}

export async function updateQuestionPack(code: string, questionPack: QuestionPack) {
  return mutateRoom(code, (room) => ({
    ...room,
    updatedAt: Date.now(),
    questionPack,
  }));
}

export async function adjustParticipantScore(
  code: string,
  participantId: string,
  delta: number,
  reason = "Host Adjustment",
  roundNumber = 0
) {
  return mutateRoom(code, (room) => {
    const target = room.participants.find((p) => p.id === participantId);
    if (!target) return room;
    return {
      ...room,
      updatedAt: Date.now(),
      feedbackEvent: makeFeedback(delta >= 0 ? "correct" : "wrong", target.name, delta),
      participants: room.participants.map((p) =>
        p.id === participantId
          ? { ...p, score: p.score + delta, lastScoreDelta: delta }
          : p
      ),
      scoreLogs: [
        {
          id: generateId("log"),
          participantId,
          participantName: target.name,
          round: roundNumber,
          delta,
          reason,
          timestamp: Date.now(),
        },
        ...room.scoreLogs.slice(0, 60),
      ],
    };
  });
}

// ---------- PHASE LAUNCHERS ----------

export async function setRoomPhase(code: string, phase: RoomPhase) {
  return mutateRoom(code, (room) => {
    const now = Date.now();
    if (phase === "round_1") {
      return {
        ...room,
        phase,
        feedbackEvent: null,
        updatedAt: now,
        round1: {
          questionIdx: 0,
          stage: "reading",
          questionStartedAt: now,
          buzzerWinnerId: null,
          buzzerLockedAt: null,
          falseStartIds: [],
          selectedOptionIdx: null,
          lastCorrect: null,
          playerStats: {},
          finalized: false,
        },
      };
    }
    if (phase === "round_2") {
      return {
        ...room,
        phase,
        feedbackEvent: null,
        updatedAt: now,
        round2: {
          questionIdx: 0,
          revealedClues: 1,
          answerRevealed: false,
          finalized: false,
          guesses: {},
        },
      };
    }
    if (phase === "round_3") {
      // Descending order of score up to previous round
      const turnOrder = [...room.participants]
        .sort((a, b) => b.score - a.score || a.seatIndex - b.seatIndex)
        .map((p) => p.id);
      return {
        ...room,
        phase,
        feedbackEvent: null,
        updatedAt: now,
        round3: {
          turnOrder,
          currentTurnIdx: 0,
          questionIdx: 0,
          turnCompleted: false,
          secondsLeft: 60,
          timerRunning: false,
          timerUpdatedAt: now,
          selectedTier: null,
          challengeActive: false,
          stealOpen: false,
          buzzerWinnerId: null,
          buzzerLockedAt: null,
          selectedOptionIdx: null,
          directGuessText: "",
          revealedCorrect: false,
          lastOutcome: null,
        },
      };
    }
    if (phase === "round_4") {
      // Descending order of score up to previous round
      const turnOrder = [...room.participants]
        .sort((a, b) => b.score - a.score || a.seatIndex - b.seatIndex)
        .map((p) => p.id);
      return {
        ...room,
        phase,
        feedbackEvent: null,
        updatedAt: now,
        round4: {
          turnOrder,
          currentTurnIdx: 0,
          questionIdx: 0,
          turnStartedAt: now,
          durationSec: 60,
          turnResolved: false,
          finalized: false,
          submissions: {},
        },
      };
    }
    if (phase === "round_5") {
      return {
        ...room,
        phase,
        feedbackEvent: null,
        updatedAt: now,
        round5: {
          questionIdx: 0,
          buzzerOpen: true,
          buzzerWinnerId: null,
          buzzerLockedAt: null,
          selectedOptionIdx: null,
          answerRevealed: false,
          completedQuestions: [],
          hatTrickBanner: null,
        },
      };
    }
    return { ...room, phase, feedbackEvent: null, updatedAt: now };
  });
}

// ---------- ROUND 1: SEQUENTIAL BUZZER ROUND ----------

export async function openRound1OptionsAndBuzzer(code: string) {
  return mutateRoom(code, (room) => {
    if (!room.round1 || room.round1.finalized) return room;
    return {
      ...room,
      updatedAt: Date.now(),
      round1: {
        ...room.round1,
        stage: "answering",
        questionStartedAt: Date.now(),
        buzzerWinnerId: null,
        buzzerLockedAt: null,
        selectedOptionIdx: null,
        lastCorrect: null,
      },
    };
  });
}

export async function buzzRound1(code: string, participantId: string) {
  return mutateRoom(code, (room) => {
    const r1 = room.round1;
    if (!r1 || r1.finalized || r1.stage === "resolved") return room;

    // Pressed buzzer during Question Reading Time -> locked out from options for this question!
    if (r1.stage === "reading") {
      if (r1.falseStartIds.includes(participantId)) return room;
      return {
        ...room,
        updatedAt: Date.now(),
        round1: {
          ...r1,
          falseStartIds: [...r1.falseStartIds, participantId],
        },
      };
    }

    // Pressed during answering phase
    if (r1.falseStartIds.includes(participantId)) return room;
    if (r1.buzzerWinnerId) return room;

    return {
      ...room,
      updatedAt: Date.now(),
      round1: {
        ...r1,
        buzzerWinnerId: participantId,
        buzzerLockedAt: Date.now(),
      },
    };
  });
}

export async function submitRound1BuzzerOption(
  code: string,
  participantId: string,
  optionIdx: 0 | 1
) {
  return mutateRoom(code, (room) => {
    const r1 = room.round1;
    if (!r1 || r1.finalized || r1.stage !== "answering") return room;
    if (r1.buzzerWinnerId !== participantId) return room;

    const q = room.questionPack.round1[r1.questionIdx];
    if (!q) return room;

    const isCorrect = optionIdx === q.correctIndex;
    const now = Date.now();
    const responseMs = Math.max(200, (r1.buzzerLockedAt || now) - r1.questionStartedAt);
    const prevStat = r1.playerStats[participantId] || { correctCount: 0, totalMs: 0 };
    const player = room.participants.find((p) => p.id === participantId);

    return {
      ...room,
      updatedAt: now,
      feedbackEvent: makeFeedback(
        isCorrect ? "correct" : "wrong",
        player?.name || "Contestant",
        isCorrect ? 1 : 0
      ),
      round1: {
        ...r1,
        stage: "resolved",
        selectedOptionIdx: optionIdx,
        lastCorrect: isCorrect,
        playerStats: {
          ...r1.playerStats,
          [participantId]: {
            correctCount: prevStat.correctCount + (isCorrect ? 1 : 0),
            totalMs: prevStat.totalMs + responseMs,
          },
        },
      },
    };
  });
}

export async function simulateRound1BotBuzz(code: string) {
  return mutateRoom(code, (room) => {
    const r1 = room.round1;
    if (!r1 || r1.finalized) return room;
    const bots = room.participants.filter(
      (p) => p.isBot && !r1.falseStartIds.includes(p.id)
    );
    if (bots.length === 0) return room;
    const pick = bots[Math.floor(Math.random() * bots.length)];
    const q = room.questionPack.round1[r1.questionIdx];
    if (!q) return room;

    const now = Date.now();
    const chosenOpt: 0 | 1 =
      Math.random() < 0.78 ? q.correctIndex : ((q.correctIndex === 0 ? 1 : 0) as 0 | 1);
    const isCorrect = chosenOpt === q.correctIndex;
    const responseMs = 1100 + Math.floor(Math.random() * 1900);
    const prevStat = r1.playerStats[pick.id] || { correctCount: 0, totalMs: 0 };

    return {
      ...room,
      updatedAt: now,
      feedbackEvent: makeFeedback(
        isCorrect ? "correct" : "wrong",
        pick.name,
        isCorrect ? 1 : 0
      ),
      round1: {
        ...r1,
        stage: "resolved",
        buzzerWinnerId: pick.id,
        buzzerLockedAt: now,
        selectedOptionIdx: chosenOpt,
        lastCorrect: isCorrect,
        playerStats: {
          ...r1.playerStats,
          [pick.id]: {
            correctCount: prevStat.correctCount + (isCorrect ? 1 : 0),
            totalMs: prevStat.totalMs + responseMs,
          },
        },
      },
    };
  });
}

export async function nextRound1Question(code: string) {
  return mutateRoom(code, (room) => {
    const r1 = room.round1;
    if (!r1) return room;
    const maxQs = Math.min(3, room.questionPack.round1.length);
    const nextIdx = Math.min(maxQs - 1, r1.questionIdx + 1);
    const now = Date.now();
    return {
      ...room,
      updatedAt: now,
      feedbackEvent: null,
      round1: {
        ...r1,
        questionIdx: nextIdx,
        stage: "reading",
        questionStartedAt: now,
        buzzerWinnerId: null,
        buzzerLockedAt: null,
        falseStartIds: [],
        selectedOptionIdx: null,
        lastCorrect: null,
      },
    };
  });
}

export async function finalizeRound1Podiums(code: string) {
  return mutateRoom(code, (room) => {
    if (!room.round1 || room.round1.finalized) return room;
    const stats = room.round1.playerStats;

    const ranked = [...room.participants].sort((a, b) => {
      const sa = stats[a.id];
      const sb = stats[b.id];
      const ca = sa?.correctCount ?? 0;
      const cb = sb?.correctCount ?? 0;
      if (cb !== ca) return cb - ca;
      const ta = sa?.totalMs ?? Number.MAX_SAFE_INTEGER;
      const tb = sb?.totalMs ?? Number.MAX_SAFE_INTEGER;
      if (ta !== tb) return ta - tb;
      return a.seatIndex - b.seatIndex;
    });

    const bonusByRank = [20, 15, 10, 0, 0, 0];
    const tierByRank: PodiumTier[] = ["gold", "silver", "bronze", "general", "general", "general"];
    const rankMap = new Map<string, { tier: PodiumTier; bonus: number }>();

    ranked.forEach((p, idx) => {
      rankMap.set(p.id, {
        tier: tierByRank[idx] || "general",
        bonus: bonusByRank[idx] ?? 0,
      });
    });

    const now = Date.now();
    const newLogs = [...room.scoreLogs];

    const updatedParticipants = room.participants.map((p) => {
      const assigned = rankMap.get(p.id) || { tier: "general" as PodiumTier, bonus: 0 };
      const st = stats[p.id];
      if (assigned.bonus > 0) {
        newLogs.unshift({
          id: generateId("log"),
          participantId: p.id,
          participantName: p.name,
          round: 1,
          delta: assigned.bonus,
          reason: `Round 1 ${assigned.tier.toUpperCase()} Podium`,
          timestamp: now,
        });
      }
      return {
        ...p,
        podiumTier: assigned.tier,
        score: p.score + assigned.bonus,
        lastScoreDelta: assigned.bonus,
        round1CorrectCount: st?.correctCount ?? 0,
        round1TotalMs: st?.totalMs ?? 0,
      };
    });

    return {
      ...room,
      updatedAt: now,
      participants: updatedParticipants,
      scoreLogs: newLogs.slice(0, 60),
      round1: {
        ...room.round1,
        finalized: true,
      },
    };
  });
}

// ---------- ROUND 2: TOSS ROUND (6-CLUE DEDUCTION) ----------

export async function revealNextRound2Clue(code: string) {
  return mutateRoom(code, (room) => {
    if (!room.round2) return room;
    return {
      ...room,
      updatedAt: Date.now(),
      round2: {
        ...room.round2,
        revealedClues: Math.min(6, room.round2.revealedClues + 1),
      },
    };
  });
}

export async function editRound2Clue(code: string, clueIdx: number, text: string) {
  return mutateRoom(code, (room) => {
    if (!room.round2) return room;
    const sets = [...room.questionPack.round2];
    const targetSet = sets[room.round2.questionIdx];
    if (!targetSet) return room;
    const nextClues = [...targetSet.clues] as [string, string, string, string, string, string];
    nextClues[clueIdx] = text;
    sets[room.round2.questionIdx] = { ...targetSet, clues: nextClues };
    return {
      ...room,
      updatedAt: Date.now(),
      questionPack: { ...room.questionPack, round2: sets },
    };
  });
}

export async function submitRound2Guess(code: string, participantId: string, guessText: string) {
  return mutateRoom(code, (room) => {
    if (!room.round2 || room.round2.finalized) return room;
    const clueNum = room.round2.revealedClues;
    const set = room.questionPack.round2[room.round2.questionIdx];
    if (!set) return room;

    const prev = room.round2.guesses[participantId] || {
      entries: {},
      matchedAtClue: null,
      lockedFinal: false,
      awardedPoints: 0,
      hostOverride: "auto" as const,
    };

    const nextEntries = { ...prev.entries, [clueNum]: guessText.trim() };
    let matchedAtClue = prev.matchedAtClue;
    if (matchedAtClue === null && isAnswerMatch(guessText, set.targetAnswer, set.acceptedAliases)) {
      matchedAtClue = clueNum;
    }

    const pointsMap: Record<number, number> = { 1: 6, 2: 5, 3: 4, 4: 3, 5: 2, 6: 1 };
    const awardedPoints = matchedAtClue ? pointsMap[matchedAtClue] ?? 0 : 0;

    return {
      ...room,
      updatedAt: Date.now(),
      round2: {
        ...room.round2,
        guesses: {
          ...room.round2.guesses,
          [participantId]: {
            ...prev,
            entries: nextEntries,
            matchedAtClue,
            lockedFinal: clueNum >= 5 ? true : prev.lockedFinal,
            awardedPoints,
          },
        },
      },
    };
  });
}

export async function simulateRound2Bots(code: string) {
  return mutateRoom(code, (room) => {
    if (!room.round2 || room.round2.finalized) return room;
    const clueNum = room.round2.revealedClues;
    const set = room.questionPack.round2[room.round2.questionIdx];
    if (!set) return room;

    const pointsMap: Record<number, number> = { 1: 6, 2: 5, 3: 4, 4: 3, 5: 2, 6: 1 };
    const nextGuesses = { ...room.round2.guesses };

    room.participants.forEach((p, idx) => {
      if (!p.isBot) return;
      const prev = nextGuesses[p.id] || {
        entries: {},
        matchedAtClue: null,
        lockedFinal: false,
        awardedPoints: 0,
        hostOverride: "auto" as const,
      };
      if (prev.entries[clueNum]) return;
      const shouldGuessRight = clueNum >= (idx % 4) + 2 || Math.random() < 0.35;
      const guess = shouldGuessRight ? set.targetAnswer : "...";
      const nextEntries = { ...prev.entries, [clueNum]: guess };
      const matchedAtClue =
        prev.matchedAtClue !== null
          ? prev.matchedAtClue
          : shouldGuessRight
            ? clueNum
            : null;
      nextGuesses[p.id] = {
        ...prev,
        entries: nextEntries,
        matchedAtClue,
        lockedFinal: clueNum >= 5,
        awardedPoints: matchedAtClue ? pointsMap[matchedAtClue] ?? 0 : 0,
      };
    });

    return {
      ...room,
      updatedAt: Date.now(),
      round2: {
        ...room.round2,
        guesses: nextGuesses,
      },
    };
  });
}

export async function overrideRound2Player(
  code: string,
  participantId: string,
  override: "correct" | "wrong"
) {
  return mutateRoom(code, (room) => {
    if (!room.round2 || room.round2.finalized) return room;
    const prev = room.round2.guesses[participantId] || {
      entries: {},
      matchedAtClue: null,
      lockedFinal: false,
      awardedPoints: 0,
      hostOverride: "auto" as const,
    };
    const clueKeys = Object.keys(prev.entries)
      .map(Number)
      .sort((a, b) => a - b);
    const earliestClue = clueKeys.length > 0 ? clueKeys[clueKeys.length - 1] : room.round2.revealedClues;
    const pointsMap: Record<number, number> = { 1: 6, 2: 5, 3: 4, 4: 3, 5: 2, 6: 1 };

    const matchedAtClue = override === "correct" ? prev.matchedAtClue ?? earliestClue : null;
    const awardedPoints = override === "correct" && matchedAtClue ? pointsMap[matchedAtClue] ?? 1 : 0;

    return {
      ...room,
      updatedAt: Date.now(),
      round2: {
        ...room.round2,
        guesses: {
          ...room.round2.guesses,
          [participantId]: {
            ...prev,
            matchedAtClue,
            awardedPoints,
            hostOverride: override,
          },
        },
      },
    };
  });
}

export async function scoreRound2Set(code: string) {
  return mutateRoom(code, (room) => {
    if (!room.round2 || room.round2.finalized) return room;
    const now = Date.now();
    const newLogs = [...room.scoreLogs];
    let anyCorrect = false;

    const updatedParticipants = room.participants.map((p) => {
      const g = room.round2!.guesses[p.id];
      const pts = g?.awardedPoints ?? 0;
      if (pts > 0) {
        anyCorrect = true;
        newLogs.unshift({
          id: generateId("log"),
          participantId: p.id,
          participantName: p.name,
          round: 2,
          delta: pts,
          reason: `Round 2 Toss (Clue #${g?.matchedAtClue})`,
          timestamp: now,
        });
      }
      return {
        ...p,
        score: p.score + pts,
        lastScoreDelta: pts,
      };
    });

    return {
      ...room,
      updatedAt: now,
      feedbackEvent: makeFeedback(anyCorrect ? "correct" : "wrong", "Toss Round", anyCorrect ? 6 : 0),
      participants: updatedParticipants,
      scoreLogs: newLogs.slice(0, 60),
      round2: {
        ...room.round2,
        answerRevealed: true,
        finalized: true,
      },
    };
  });
}

export async function nextRound2Set(code: string) {
  return mutateRoom(code, (room) => {
    if (!room.round2) return room;
    const total = room.questionPack.round2.length;
    if (total === 0) return room;
    const nextIdx = (room.round2.questionIdx + 1) % total;
    return {
      ...room,
      updatedAt: Date.now(),
      feedbackEvent: null,
      round2: {
        questionIdx: nextIdx,
        revealedClues: 1,
        answerRevealed: false,
        finalized: false,
        guesses: {},
      },
    };
  });
}

// ---------- ROUND 3: POWER PLAY ----------

const TIER_POINTS: Record<0 | 2 | 3 | 4, number> = {
  0: 12,
  4: 10,
  3: 6,
  2: 4,
};

export async function selectRound3Tier(code: string, tier: 0 | 2 | 3 | 4) {
  return mutateRoom(code, (room) => {
    if (!room.round3) return room;
    return {
      ...room,
      updatedAt: Date.now(),
      round3: {
        ...room.round3,
        selectedTier: tier,
        selectedOptionIdx: null,
        directGuessText: "",
      },
    };
  });
}

export async function toggleRound3Challenge(code: string) {
  return mutateRoom(code, (room) => {
    if (!room.round3) return room;
    return {
      ...room,
      updatedAt: Date.now(),
      round3: {
        ...room.round3,
        challengeActive: !room.round3.challengeActive,
      },
    };
  });
}

export async function setRound3TimerRunning(code: string, running: boolean, secondsLeft?: number) {
  return mutateRoom(code, (room) => {
    if (!room.round3) return room;
    return {
      ...room,
      updatedAt: Date.now(),
      round3: {
        ...room.round3,
        timerRunning: running,
        secondsLeft: secondsLeft ?? room.round3.secondsLeft,
        timerUpdatedAt: Date.now(),
      },
    };
  });
}

export async function setRound3AnswerSelection(
  code: string,
  optionIdx: number | null,
  directGuessText = ""
) {
  return mutateRoom(code, (room) => {
    if (!room.round3) return room;
    return {
      ...room,
      updatedAt: Date.now(),
      round3: {
        ...room.round3,
        selectedOptionIdx: optionIdx,
        directGuessText,
      },
    };
  });
}

export async function openRound3Steal(code: string) {
  return mutateRoom(code, (room) => {
    if (!room.round3) return room;
    return {
      ...room,
      updatedAt: Date.now(),
      round3: {
        ...room.round3,
        timerRunning: false,
        stealOpen: true,
        buzzerWinnerId: null,
        buzzerLockedAt: null,
        selectedOptionIdx: null,
        selectedTier: room.round3.selectedTier ?? 4,
      },
    };
  });
}

export async function buzzRound3Steal(code: string, participantId: string) {
  return mutateRoom(code, (room) => {
    if (!room.round3 || !room.round3.stealOpen || room.round3.buzzerWinnerId) return room;
    const activeId = room.round3.turnOrder[room.round3.currentTurnIdx];
    if (participantId === activeId) return room;
    return {
      ...room,
      updatedAt: Date.now(),
      round3: {
        ...room.round3,
        buzzerWinnerId: participantId,
        buzzerLockedAt: Date.now(),
      },
    };
  });
}

export async function resolveRound3Answer(code: string, isCorrect: boolean) {
  return mutateRoom(code, (room) => {
    if (!room.round3) return room;
    const r3 = room.round3;
    const targetId = r3.buzzerWinnerId || r3.turnOrder[r3.currentTurnIdx];
    const participant = room.participants.find((p) => p.id === targetId);
    if (!participant) return room;

    const tier = r3.selectedTier ?? 0;
    const base = TIER_POINTS[tier];
    const multiplier = r3.challengeActive && !r3.buzzerWinnerId ? 2 : 1;
    const delta = (isCorrect ? 1 : -1) * base * multiplier;
    const now = Date.now();

    const updatedParticipants = room.participants.map((p) =>
      p.id === targetId ? { ...p, score: p.score + delta, lastScoreDelta: delta } : p
    );

    return {
      ...room,
      updatedAt: now,
      feedbackEvent: makeFeedback(isCorrect ? "correct" : "wrong", participant.name, delta),
      participants: updatedParticipants,
      scoreLogs: [
        {
          id: generateId("log"),
          participantId: targetId,
          participantName: participant.name,
          round: 3,
          delta,
          reason: `Round 3 Power Play (${tier === 0 ? "Direct" : `${tier} Opts`}${
            multiplier === 2 ? " 2x Challenge" : ""
          })`,
          timestamp: now,
        },
        ...room.scoreLogs.slice(0, 60),
      ],
      round3: {
        ...r3,
        turnCompleted: true,
        timerRunning: false,
        selectedTier: null,
        challengeActive: false,
        stealOpen: false,
        buzzerWinnerId: null,
        buzzerLockedAt: null,
        selectedOptionIdx: null,
        directGuessText: "",
        revealedCorrect: true,
        lastOutcome: {
          participantId: targetId,
          participantName: participant.name,
          delta,
          correct: isCorrect,
        },
      },
    };
  });
}

export async function nextRound3Turn(code: string) {
  return mutateRoom(code, (room) => {
    if (!room.round3) return room;
    const count = Math.max(1, room.round3.turnOrder.length);
    const nextTurn = (room.round3.currentTurnIdx + 1) % count;
    const qCount = Math.max(1, room.questionPack.round3.length);
    return {
      ...room,
      updatedAt: Date.now(),
      feedbackEvent: null,
      round3: {
        ...room.round3,
        currentTurnIdx: nextTurn,
        questionIdx: (room.round3.questionIdx + 1) % qCount,
        turnCompleted: false,
        secondsLeft: 60,
        timerRunning: false,
        timerUpdatedAt: Date.now(),
        selectedTier: null,
        challengeActive: false,
        stealOpen: false,
        buzzerWinnerId: null,
        buzzerLockedAt: null,
        selectedOptionIdx: null,
        directGuessText: "",
        revealedCorrect: false,
        lastOutcome: null,
      },
    };
  });
}

export async function nextRound3QuestionOnly(code: string) {
  return mutateRoom(code, (room) => {
    if (!room.round3) return room;
    const qCount = Math.max(1, room.questionPack.round3.length);
    return {
      ...room,
      updatedAt: Date.now(),
      round3: {
        ...room.round3,
        questionIdx: (room.round3.questionIdx + 1) % qCount,
        selectedTier: null,
        challengeActive: false,
        stealOpen: false,
        buzzerWinnerId: null,
        buzzerLockedAt: null,
        selectedOptionIdx: null,
        directGuessText: "",
        revealedCorrect: false,
      },
    };
  });
}

// ---------- ROUND 4: GOOGLY ROUND (1-BY-1 DESCENDING SCORE ORDER) ----------

function applyRound4TurnScore(
  room: RoomState,
  participantId: string,
  questionId: string,
  answer: string,
  status: "correct" | "wrong" | "timeout"
): RoomState {
  if (!room.round4) return room;
  const target = room.participants.find((p) => p.id === participantId);
  if (!target) return room;

  const prevSub = room.round4.submissions[participantId];
  const prevDelta = prevSub?.scored ? prevSub.delta : 0;
  const nextDelta = status === "correct" ? 20 : status === "wrong" ? -10 : 0;
  const netDelta = nextDelta - prevDelta;
  const now = Date.now();

  const updatedParticipants = room.participants.map((p) =>
    p.id === participantId
      ? { ...p, score: p.score + netDelta, lastScoreDelta: nextDelta }
      : p
  );

  return {
    ...room,
    updatedAt: now,
    feedbackEvent:
      status === "timeout"
        ? null
        : makeFeedback(status === "correct" ? "correct" : "wrong", target.name, nextDelta),
    participants: updatedParticipants,
    scoreLogs:
      netDelta !== 0
        ? [
            {
              id: generateId("log"),
              participantId,
              participantName: target.name,
              round: 4,
              delta: netDelta,
              reason:
                status === "correct"
                  ? "Round 4 Googly Solved (+20)"
                  : status === "wrong"
                    ? "Round 4 Googly Wrong (-10)"
                    : "Round 4 Googly Timeout",
              timestamp: now,
            },
            ...room.scoreLogs.slice(0, 60),
          ]
        : room.scoreLogs,
    round4: {
      ...room.round4,
      turnResolved: true,
      submissions: {
        ...room.round4.submissions,
        [participantId]: {
          questionId,
          answer: answer.trim(),
          submittedAt: now,
          status,
          delta: nextDelta,
          scored: true,
        },
      },
    },
  };
}

export async function submitRound4Answer(code: string, participantId: string, answer: string) {
  return mutateRoom(code, (room) => {
    const r4 = room.round4;
    if (!r4 || r4.finalized || r4.turnResolved) return room;
    const activeId = r4.turnOrder[r4.currentTurnIdx];
    if (activeId !== participantId) return room;

    const q = room.questionPack.round4[r4.questionIdx % Math.max(1, room.questionPack.round4.length)];
    if (!q) return room;

    const matched = isAnswerMatch(answer, q.answer, q.acceptedAliases);
    return applyRound4TurnScore(room, participantId, q.id, answer, matched ? "correct" : "wrong");
  });
}

export async function simulateRound4CurrentBot(code: string) {
  return mutateRoom(code, (room) => {
    const r4 = room.round4;
    if (!r4 || r4.finalized || r4.turnResolved) return room;
    const activeId = r4.turnOrder[r4.currentTurnIdx];
    if (!activeId) return room;
    const q = room.questionPack.round4[r4.questionIdx % Math.max(1, room.questionPack.round4.length)];
    if (!q) return room;

    const roll = Math.random();
    if (roll < 0.65) {
      return applyRound4TurnScore(room, activeId, q.id, q.answer, "correct");
    }
    return applyRound4TurnScore(room, activeId, q.id, "?", "wrong");
  });
}

export async function overrideRound4Current(
  code: string,
  status: "correct" | "wrong" | "timeout"
) {
  return mutateRoom(code, (room) => {
    const r4 = room.round4;
    if (!r4 || r4.finalized) return room;
    const activeId = r4.turnOrder[r4.currentTurnIdx];
    if (!activeId) return room;
    const q = room.questionPack.round4[r4.questionIdx % Math.max(1, room.questionPack.round4.length)];
    const prevAnswer = r4.submissions[activeId]?.answer || "";
    return applyRound4TurnScore(room, activeId, q?.id || "", prevAnswer, status);
  });
}

export async function nextRound4Turn(code: string) {
  return mutateRoom(code, (room) => {
    const r4 = room.round4;
    if (!r4) return room;
    const nextTurnIdx = r4.currentTurnIdx + 1;
    const now = Date.now();
    if (nextTurnIdx >= r4.turnOrder.length) {
      return {
        ...room,
        updatedAt: now,
        feedbackEvent: null,
        round4: {
          ...r4,
          finalized: true,
        },
      };
    }
    return {
      ...room,
      updatedAt: now,
      feedbackEvent: null,
      round4: {
        ...r4,
        currentTurnIdx: nextTurnIdx,
        questionIdx: r4.questionIdx + 1,
        turnStartedAt: now,
        turnResolved: false,
      },
    };
  });
}

export async function finalizeRound4Googly(code: string) {
  return mutateRoom(code, (room) => {
    if (!room.round4) return room;
    return {
      ...room,
      updatedAt: Date.now(),
      round4: {
        ...room.round4,
        finalized: true,
      },
    };
  });
}

// ---------- ROUND 5: COVER DRIVE (15-Q 2-OPTION RAPID FIRE + HAT-TRICK) ----------

export async function openRound5Buzzer(code: string) {
  return mutateRoom(code, (room) => {
    if (!room.round5) return room;
    return {
      ...room,
      updatedAt: Date.now(),
      round5: {
        ...room.round5,
        buzzerOpen: true,
        buzzerWinnerId: null,
        buzzerLockedAt: null,
        selectedOptionIdx: null,
        hatTrickBanner: null,
      },
    };
  });
}

export async function buzzRound5(code: string, participantId: string) {
  return mutateRoom(code, (room) => {
    if (!room.round5 || !room.round5.buzzerOpen || room.round5.buzzerWinnerId) return room;
    return {
      ...room,
      updatedAt: Date.now(),
      round5: {
        ...room.round5,
        buzzerOpen: false,
        buzzerWinnerId: participantId,
        buzzerLockedAt: Date.now(),
        selectedOptionIdx: null,
      },
    };
  });
}

export async function revealRound5Answer(code: string) {
  return mutateRoom(code, (room) => {
    if (!room.round5) return room;
    return {
      ...room,
      updatedAt: Date.now(),
      round5: {
        ...room.round5,
        answerRevealed: true,
      },
    };
  });
}

function applyRound5Scoring(
  room: RoomState,
  winnerId: string,
  isCorrect: boolean,
  selectedOptionIdx: 0 | 1 | null
): RoomState {
  if (!room.round5) return room;
  const target = room.participants.find((p) => p.id === winnerId);
  if (!target) return room;

  const now = Date.now();
  const newLogs = [...room.scoreLogs];
  let hatTrickBanner: {
    participantId: string;
    participantName: string;
    hatTrickCount: number;
  } | null = null;
  let awardedDelta = isCorrect ? 5 : -5;

  const updatedParticipants = room.participants.map((p) => {
    if (p.id !== winnerId) return p;

    if (isCorrect) {
      const nextStreak = p.streak + 1;
      const triggeredHatTrick = nextStreak > 0 && nextStreak % 3 === 0;
      const totalDelta = 5 + (triggeredHatTrick ? 10 : 0);
      awardedDelta = totalDelta;
      const nextHatTricks = p.hatTricks + (triggeredHatTrick ? 1 : 0);
      const nextBest = Math.max(p.bestStreak, nextStreak);

      if (triggeredHatTrick) {
        hatTrickBanner = {
          participantId: p.id,
          participantName: p.name,
          hatTrickCount: nextHatTricks,
        };
      }

      newLogs.unshift({
        id: generateId("log"),
        participantId: p.id,
        participantName: p.name,
        round: 5,
        delta: totalDelta,
        reason: triggeredHatTrick
          ? "Round 5 Cover Drive + HAT-TRICK Bonus (+10)"
          : "Round 5 Cover Drive Correct",
        timestamp: now,
      });

      return {
        ...p,
        score: p.score + totalDelta,
        streak: nextStreak,
        bestStreak: nextBest,
        hatTricks: nextHatTricks,
        lastScoreDelta: totalDelta,
      };
    } else {
      newLogs.unshift({
        id: generateId("log"),
        participantId: p.id,
        participantName: p.name,
        round: 5,
        delta: -5,
        reason: "Round 5 Cover Drive Wrong",
        timestamp: now,
      });

      return {
        ...p,
        score: p.score - 5,
        streak: 0,
        lastScoreDelta: -5,
      };
    }
  });

  const completed = room.round5.completedQuestions.includes(room.round5.questionIdx)
    ? room.round5.completedQuestions
    : [...room.round5.completedQuestions, room.round5.questionIdx];

  return {
    ...room,
    updatedAt: now,
    feedbackEvent: makeFeedback(isCorrect ? "correct" : "wrong", target.name, awardedDelta),
    participants: updatedParticipants,
    scoreLogs: newLogs.slice(0, 60),
    round5: {
      ...room.round5,
      buzzerOpen: false,
      selectedOptionIdx,
      answerRevealed: true,
      completedQuestions: completed,
      hatTrickBanner,
    },
  };
}

export async function submitRound5Option(
  code: string,
  participantId: string,
  optionIdx: 0 | 1
) {
  return mutateRoom(code, (room) => {
    if (!room.round5 || room.round5.buzzerWinnerId !== participantId || room.round5.answerRevealed) {
      return room;
    }
    const q = room.questionPack.round5[room.round5.questionIdx];
    if (!q) return room;
    const isCorrect = optionIdx === q.correctIndex;
    return applyRound5Scoring(room, participantId, isCorrect, optionIdx);
  });
}

export async function scoreRound5Answer(code: string, isCorrect: boolean) {
  return mutateRoom(code, (room) => {
    if (!room.round5 || !room.round5.buzzerWinnerId) return room;
    const q = room.questionPack.round5[room.round5.questionIdx];
    const fallbackIdx = q ? (isCorrect ? q.correctIndex : ((q.correctIndex === 0 ? 1 : 0) as 0 | 1)) : null;
    return applyRound5Scoring(room, room.round5.buzzerWinnerId, isCorrect, fallbackIdx);
  });
}

export async function nextRound5Question(code: string) {
  return mutateRoom(code, (room) => {
    if (!room.round5) return room;
    const totalQs = Math.min(15, room.questionPack.round5.length);
    const nextIdx = Math.min(totalQs - 1, room.round5.questionIdx + 1);
    return {
      ...room,
      updatedAt: Date.now(),
      feedbackEvent: null,
      round5: {
        ...room.round5,
        questionIdx: nextIdx,
        buzzerOpen: true,
        buzzerWinnerId: null,
        buzzerLockedAt: null,
        selectedOptionIdx: null,
        answerRevealed: false,
        hatTrickBanner: null,
      },
    };
  });
}

// ---------- REAL-TIME SUBSCRIPTION ----------

export function subscribeRoom(
  code: string,
  onChange: (room: RoomState | null) => void
): () => void {
  const normalized = code.trim().toUpperCase();
  const firebaseClients = getFirebaseClients();

  if (firebaseClients && isFirebaseConfigured()) {
    const unsub = onSnapshot(doc(firebaseClients.db, "rooms", normalized), (snap) => {
      if (snap.exists()) {
        const data = snap.data() as RoomState;
        broadcastLocalRoom(data);
        onChange(data);
      } else {
        onChange(readLocalRoom(normalized));
      }
    });
    return unsub;
  }

  onChange(readLocalRoom(normalized));

  const ch = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel(CHANNEL_NAME) : null;
  const onMsg = (ev: MessageEvent) => {
    if (ev.data?.type === "ROOM_UPDATED" && ev.data?.code === normalized) {
      onChange(ev.data.room as RoomState);
    }
  };
  ch?.addEventListener("message", onMsg);

  const onStorage = (ev: StorageEvent) => {
    if (ev.key === `${ROOM_STORAGE_PREFIX}${normalized}`) {
      onChange(ev.newValue ? (JSON.parse(ev.newValue) as RoomState) : null);
    }
  };
  window.addEventListener("storage", onStorage);

  return () => {
    ch?.removeEventListener("message", onMsg);
    ch?.close();
    window.removeEventListener("storage", onStorage);
  };
}
