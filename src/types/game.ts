export type AppLanguage = "bn" | "en" | "hi";

export type RoomPhase =
  | "lobby"
  | "round_1"
  | "round_2"
  | "round_3"
  | "round_4"
  | "round_5"
  | "finale";

export type PodiumTier = "gold" | "silver" | "bronze" | "general";

export type MediaType = "none" | "image" | "audio" | "video";

export interface Round1Question {
  id: string;
  prompt: string;
  options: [string, string];
  correctIndex: 0 | 1;
  category?: string;
}

export interface Round2Question {
  id: string;
  targetAnswer: string;
  acceptedAliases: string[];
  clues: [string, string, string, string, string, string];
  category?: string;
}

export interface Round3Question {
  id: string;
  prompt: string;
  mediaType: MediaType;
  mediaUrl?: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  directAnswer: string;
  category?: string;
}

export interface Round4Question {
  id: string;
  riddle: string;
  hint?: string;
  answer: string;
  acceptedAliases: string[];
  category?: string;
}

export interface Round5Question {
  id: string;
  prompt: string;
  answer: string;
  options: [string, string];
  correctIndex: 0 | 1;
  category?: string;
}

export interface QuestionPack {
  id: string;
  name: string;
  round1: Round1Question[];
  round2: Round2Question[];
  round3: Round3Question[];
  round4: Round4Question[];
  round5: Round5Question[];
}

export interface Participant {
  id: string;
  name: string;
  district: string;
  avatar: string;
  seatIndex: number; // 0 to 5 (max 6)
  score: number;
  podiumTier: PodiumTier | null;
  streak: number;
  bestStreak: number;
  hatTricks: number;
  isBot?: boolean;
  connected: boolean;
  joinedAt: number;
  lastScoreDelta?: number;
  round1CorrectCount?: number;
  round1TotalMs?: number;
}

export interface ScoreLogEntry {
  id: string;
  participantId: string;
  participantName: string;
  round: number;
  delta: number;
  reason: string;
  timestamp: number;
}

export interface FeedbackEvent {
  id: string;
  type: "correct" | "wrong";
  participantName: string;
  delta: number;
  timestamp: number;
}

export interface Round1PlayerStat {
  correctCount: number;
  totalMs: number;
}

export interface Round1State {
  questionIdx: number; // 0, 1, 2 (runs one by one!)
  stage: "reading" | "answering" | "resolved";
  questionStartedAt: number;
  buzzerWinnerId: string | null;
  buzzerLockedAt: number | null;
  falseStartIds: string[]; // pressed buzzer during reading time -> cannot get options!
  selectedOptionIdx: 0 | 1 | null;
  lastCorrect: boolean | null;
  playerStats: Record<string, Round1PlayerStat>;
  finalized: boolean;
}

export interface Round2GuessState {
  entries: Record<number, string>;
  matchedAtClue: number | null;
  lockedFinal: boolean;
  awardedPoints: number;
  hostOverride: "auto" | "correct" | "wrong";
}

export interface Round2State {
  questionIdx: number;
  revealedClues: number;
  answerRevealed: boolean;
  finalized: boolean;
  guesses: Record<string, Round2GuessState>;
}

export interface Round3State {
  turnOrder: string[];
  currentTurnIdx: number;
  questionIdx: number;
  turnCompleted: boolean;
  secondsLeft: number;
  timerRunning: boolean;
  timerUpdatedAt: number;
  selectedTier: 0 | 2 | 3 | 4 | null;
  challengeActive: boolean;
  stealOpen: boolean;
  buzzerWinnerId: string | null;
  buzzerLockedAt: number | null;
  selectedOptionIdx: number | null;
  directGuessText: string;
  revealedCorrect: boolean;
  lastOutcome?: {
    participantId: string;
    participantName: string;
    delta: number;
    correct: boolean;
  } | null;
}

export interface Round4Submission {
  questionId: string;
  answer: string;
  submittedAt: number;
  status: "pending" | "correct" | "wrong" | "timeout";
  delta: number;
  scored: boolean;
}

export interface Round4State {
  turnOrder: string[]; // descending order of score up to previous round
  currentTurnIdx: number;
  questionIdx: number; // 1 unique question per contestant
  turnStartedAt: number;
  durationSec: number;
  turnResolved: boolean;
  finalized: boolean;
  submissions: Record<string, Round4Submission>;
}

export interface Round5State {
  questionIdx: number; // 0..14
  buzzerOpen: boolean;
  buzzerWinnerId: string | null;
  buzzerLockedAt: number | null;
  selectedOptionIdx: 0 | 1 | null;
  answerRevealed: boolean;
  completedQuestions: number[];
  hatTrickBanner?: {
    participantId: string;
    participantName: string;
    hatTrickCount: number;
  } | null;
}

export interface RoomState {
  code: string;
  seasonName: string;
  hostId: string;
  hostName: string;
  language: AppLanguage;
  phase: RoomPhase;
  maxPlayers: 6;
  scoreboardOpen: boolean;
  hideHostAnswers: boolean;
  feedbackEvent?: FeedbackEvent | null;
  createdAt: number;
  updatedAt: number;
  participants: Participant[];
  questionPack: QuestionPack;
  scoreLogs: ScoreLogEntry[];
  syncMode: "firebase" | "local";
  round1?: Round1State;
  round2?: Round2State;
  round3?: Round3State;
  round4?: Round4State;
  round5?: Round5State;
}

export interface StudioAvatar {
  id: string;
  emoji: string;
  labelKey: string;
  accent: string;
}

export const STUDIO_AVATARS: StudioAvatar[] = [
  { id: "tiger", emoji: "🐯", labelKey: "Bengal Tiger", accent: "#FFD700" },
  { id: "lion", emoji: "🦁", labelKey: "Dada Lion", accent: "#F59E0B" },
  { id: "eagle", emoji: "🦅", labelKey: "Sky Eagle", accent: "#00E5FF" },
  { id: "cricket", emoji: "🏏", labelKey: "Cover Drive", accent: "#10B981" },
  { id: "crown", emoji: "👑", labelKey: "Maharaja", accent: "#FFD700" },
  { id: "fire", emoji: "🔥", labelKey: "Agni", accent: "#EF4444" },
  { id: "bolt", emoji: "⚡", labelKey: "Vidyut", accent: "#38BDF8" },
  { id: "star", emoji: "🌟", labelKey: "Dhrubatara", accent: "#A855F7" },
  { id: "lotus", emoji: "🪷", labelKey: "Padma", accent: "#EC4899" },
  { id: "owl", emoji: "🦉", labelKey: "Gyani", accent: "#14B8A6" },
  { id: "rocket", emoji: "🚀", labelKey: "Abhijan", accent: "#6366F1" },
  { id: "trophy", emoji: "🏆", labelKey: "Champion", accent: "#FBBF24" },
];

export const MAX_PARTICIPANTS = 6;
