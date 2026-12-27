"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  Plus,
  Trash2,
  Edit3,
  RotateCcw,
  X,
  Upload,
  CheckCircle2,
} from "lucide-react";
import {
  MediaType,
  QuestionPack,
  Round1Question,
  Round2Question,
  Round3Question,
  Round4Question,
  Round5Question,
} from "@/types/game";
import { useStudio } from "@/context/StudioContext";
import { GAME_STRINGS } from "@/lib/gameI18n";
import { getStarterQuestionPack } from "@/lib/starterPack";
import { generateId } from "@/lib/roomService";
import { studioSound } from "@/lib/sound";

interface QuestionBuilderModalProps {
  open: boolean;
  onClose: () => void;
  pack: QuestionPack;
  onSavePack: (nextPack: QuestionPack) => Promise<void>;
}

export function QuestionBuilderModal({
  open,
  onClose,
  pack,
  onSavePack,
}: QuestionBuilderModalProps) {
  const { language } = useStudio();
  const gs = GAME_STRINGS[language];
  const [activeRound, setActiveRound] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Round 1 form
  const [r1Prompt, setR1Prompt] = useState("");
  const [r1Opt0, setR1Opt0] = useState("");
  const [r1Opt1, setR1Opt1] = useState("");
  const [r1Correct, setR1Correct] = useState<0 | 1>(0);

  // Round 2 form
  const [r2Answer, setR2Answer] = useState("");
  const [r2Aliases, setR2Aliases] = useState("");
  const [r2Clues, setR2Clues] = useState<[string, string, string, string, string, string]>([
    "",
    "",
    "",
    "",
    "",
    "",
  ]);

  // Round 3 form
  const [r3Prompt, setR3Prompt] = useState("");
  const [r3MediaType, setR3MediaType] = useState<MediaType>("none");
  const [r3MediaUrl, setR3MediaUrl] = useState("");
  const [r3Opts, setR3Opts] = useState<[string, string, string, string]>(["", "", "", ""]);
  const [r3Correct, setR3Correct] = useState<0 | 1 | 2 | 3>(0);
  const [r3Direct, setR3Direct] = useState("");

  // Round 4 form
  const [r4Riddle, setR4Riddle] = useState("");
  const [r4Hint, setR4Hint] = useState("");
  const [r4Answer, setR4Answer] = useState("");
  const [r4Aliases, setR4Aliases] = useState("");

  // Round 5 form (with 2 options!)
  const [r5Prompt, setR5Prompt] = useState("");
  const [r5Opt0, setR5Opt0] = useState("");
  const [r5Opt1, setR5Opt1] = useState("");
  const [r5Correct, setR5Correct] = useState<0 | 1>(0);

  const resetForms = () => {
    setEditingId(null);
    setR1Prompt("");
    setR1Opt0("");
    setR1Opt1("");
    setR1Correct(0);
    setR2Answer("");
    setR2Aliases("");
    setR2Clues(["", "", "", "", "", ""]);
    setR3Prompt("");
    setR3MediaType("none");
    setR3MediaUrl("");
    setR3Opts(["", "", "", ""]);
    setR3Correct(0);
    setR3Direct("");
    setR4Riddle("");
    setR4Hint("");
    setR4Answer("");
    setR4Aliases("");
    setR5Prompt("");
    setR5Opt0("");
    setR5Opt1("");
    setR5Correct(0);
  };

  const persist = async (next: QuestionPack) => {
    setSaving(true);
    try {
      await onSavePack(next);
      studioSound.playCorrect();
      resetForms();
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setR3MediaUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveR1 = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!r1Prompt.trim() || !r1Opt0.trim() || !r1Opt1.trim()) return;
    const item: Round1Question = {
      id: editingId || generateId("r1"),
      prompt: r1Prompt.trim(),
      options: [r1Opt0.trim(), r1Opt1.trim()],
      correctIndex: r1Correct,
    };
    const nextList = editingId
      ? pack.round1.map((q) => (q.id === editingId ? item : q))
      : [...pack.round1, item];
    await persist({ ...pack, round1: nextList });
  };

  const handleSaveR2 = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!r2Answer.trim() || r2Clues.some((c) => !c.trim())) return;
    const item: Round2Question = {
      id: editingId || generateId("r2"),
      targetAnswer: r2Answer.trim(),
      acceptedAliases: r2Aliases
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      clues: r2Clues.map((c) => c.trim()) as [string, string, string, string, string, string],
    };
    const nextList = editingId
      ? pack.round2.map((q) => (q.id === editingId ? item : q))
      : [...pack.round2, item];
    await persist({ ...pack, round2: nextList });
  };

  const handleSaveR3 = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!r3Prompt.trim() || r3Opts.some((o) => !o.trim())) return;
    const item: Round3Question = {
      id: editingId || generateId("r3"),
      prompt: r3Prompt.trim(),
      mediaType: r3MediaType,
      mediaUrl: r3MediaType !== "none" ? r3MediaUrl.trim() : undefined,
      options: r3Opts.map((o) => o.trim()) as [string, string, string, string],
      correctIndex: r3Correct,
      directAnswer: r3Direct.trim() || r3Opts[r3Correct].trim(),
    };
    const nextList = editingId
      ? pack.round3.map((q) => (q.id === editingId ? item : q))
      : [...pack.round3, item];
    await persist({ ...pack, round3: nextList });
  };

  const handleSaveR4 = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!r4Riddle.trim() || !r4Answer.trim()) return;
    const item: Round4Question = {
      id: editingId || generateId("r4"),
      riddle: r4Riddle.trim(),
      hint: r4Hint.trim() || undefined,
      answer: r4Answer.trim(),
      acceptedAliases: r4Aliases
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    };
    const nextList = editingId
      ? pack.round4.map((q) => (q.id === editingId ? item : q))
      : [...pack.round4, item];
    await persist({ ...pack, round4: nextList });
  };

  const handleSaveR5 = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!r5Prompt.trim() || !r5Opt0.trim() || !r5Opt1.trim()) return;
    const opts: [string, string] = [r5Opt0.trim(), r5Opt1.trim()];
    const item: Round5Question = {
      id: editingId || generateId("r5"),
      prompt: r5Prompt.trim(),
      options: opts,
      correctIndex: r5Correct,
      answer: opts[r5Correct],
    };
    const nextList = editingId
      ? pack.round5.map((q) => (q.id === editingId ? item : q))
      : [...pack.round5, item];
    await persist({ ...pack, round5: nextList });
  };

  const handleDelete = async (round: 1 | 2 | 3 | 4 | 5, id: string) => {
    studioSound.playClick();
    if (round === 1) await persist({ ...pack, round1: pack.round1.filter((q) => q.id !== id) });
    if (round === 2) await persist({ ...pack, round2: pack.round2.filter((q) => q.id !== id) });
    if (round === 3) await persist({ ...pack, round3: pack.round3.filter((q) => q.id !== id) });
    if (round === 4) await persist({ ...pack, round4: pack.round4.filter((q) => q.id !== id) });
    if (round === 5) await persist({ ...pack, round5: pack.round5.filter((q) => q.id !== id) });
  };

  const handleResetStarter = async () => {
    await persist(getStarterQuestionPack(language));
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#040814]/92 p-3 sm:p-5 backdrop-blur-xl"
        >
          <motion.div
            initial={{ scale: 0.94, y: 18 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 14 }}
            className="studio-glass flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl"
          >
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cyan-500/20 px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFD700]/15 text-[#FFD700] border border-[#FFD700]/40">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-white">{gs.builder.title}</h2>
                  <p className="text-xs text-slate-300">{gs.builder.subtitle}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetStarter}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-amber-200 hover:bg-amber-500/20 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{gs.builder.resetStarter}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-white/15 bg-white/5 p-2 text-slate-300 hover:text-white cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Round Tabs */}
            <div className="flex flex-wrap gap-2 border-b border-cyan-500/15 bg-[#070D1F] px-6 py-3">
              {([1, 2, 3, 4, 5] as const).map((r) => {
                const count =
                  r === 1
                    ? pack.round1.length
                    : r === 2
                      ? pack.round2.length
                      : r === 3
                        ? pack.round3.length
                        : r === 4
                          ? pack.round4.length
                          : pack.round5.length;
                const active = activeRound === r;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setActiveRound(r);
                      resetForms();
                      studioSound.playClick();
                    }}
                    className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? "bg-gradient-to-r from-[#00E5FF] to-cyan-400 text-[#060B19]"
                        : "border border-cyan-500/20 bg-[#0D152B] text-slate-300 hover:text-white"
                    }`}
                  >
                    {gs.builder.roundTabPrefix} {r} ({count})
                  </button>
                );
              })}
            </div>

            {/* Content Area */}
            <div className="grid flex-1 grid-cols-1 gap-6 overflow-y-auto p-6 lg:grid-cols-2">
              {/* Left: Create / Edit Form */}
              <div className="rounded-2xl border border-cyan-500/20 bg-[#080F24]/90 p-5">
                <h3 className="mb-4 flex items-center gap-2 text-sm font-extrabold text-[#FFD700]">
                  <Plus className="h-4 w-4" />
                  <span>{editingId ? gs.builder.edit : gs.builder.addQuestion}</span>
                </h3>

                {activeRound === 1 && (
                  <form onSubmit={handleSaveR1} className="space-y-3">
                    <textarea
                      rows={2}
                      value={r1Prompt}
                      onChange={(e) => setR1Prompt(e.target.value)}
                      placeholder={gs.builder.promptLabel}
                      className="w-full rounded-xl border border-cyan-500/25 bg-[#060B19] px-3 py-2 text-sm text-white"
                      required
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        value={r1Opt0}
                        onChange={(e) => setR1Opt0(e.target.value)}
                        placeholder={`${gs.builder.optionLabel} 1`}
                        className="rounded-xl border border-cyan-500/25 bg-[#060B19] px-3 py-2 text-sm text-white"
                        required
                      />
                      <input
                        value={r1Opt1}
                        onChange={(e) => setR1Opt1(e.target.value)}
                        placeholder={`${gs.builder.optionLabel} 2`}
                        className="rounded-xl border border-cyan-500/25 bg-[#060B19] px-3 py-2 text-sm text-white"
                        required
                      />
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-300">
                      <span>{gs.builder.correctOptionLabel}:</span>
                      {([0, 1] as const).map((idx) => (
                        <label key={idx} className="inline-flex items-center gap-1 cursor-pointer">
                          <input
                            type="radio"
                            checked={r1Correct === idx}
                            onChange={() => setR1Correct(idx)}
                          />
                          <span>{gs.builder.optionLabel} {idx + 1}</span>
                        </label>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        disabled={saving}
                        className="rounded-xl bg-[#FFD700] px-4 py-2 text-xs font-extrabold text-[#060B19] cursor-pointer"
                      >
                        {gs.builder.saveQuestion}
                      </button>
                      {editingId && (
                        <button
                          type="button"
                          onClick={resetForms}
                          className="rounded-xl border border-white/15 px-3 py-2 text-xs text-slate-300 cursor-pointer"
                        >
                          {gs.builder.cancel}
                        </button>
                      )}
                    </div>
                  </form>
                )}

                {activeRound === 2 && (
                  <form onSubmit={handleSaveR2} className="space-y-2.5">
                    <input
                      value={r2Answer}
                      onChange={(e) => setR2Answer(e.target.value)}
                      placeholder={gs.builder.targetAnswerLabel}
                      className="w-full rounded-xl border border-cyan-500/25 bg-[#060B19] px-3 py-2 text-sm text-white"
                      required
                    />
                    <input
                      value={r2Aliases}
                      onChange={(e) => setR2Aliases(e.target.value)}
                      placeholder={gs.builder.aliasesLabel}
                      className="w-full rounded-xl border border-cyan-500/25 bg-[#060B19] px-3 py-2 text-xs text-white"
                    />
                    {r2Clues.map((clue, idx) => (
                      <input
                        key={idx}
                        value={clue}
                        onChange={(e) => {
                          const next = [...r2Clues] as [
                            string,
                            string,
                            string,
                            string,
                            string,
                            string,
                          ];
                          next[idx] = e.target.value;
                          setR2Clues(next);
                        }}
                        placeholder={`${gs.builder.clueLabel} ${idx + 1}`}
                        className="w-full rounded-xl border border-cyan-500/20 bg-[#060B19] px-3 py-1.5 text-xs text-white"
                        required
                      />
                    ))}
                    <div className="flex gap-2 pt-1">
                      <button
                        type="submit"
                        disabled={saving}
                        className="rounded-xl bg-[#FFD700] px-4 py-2 text-xs font-extrabold text-[#060B19] cursor-pointer"
                      >
                        {gs.builder.saveQuestion}
                      </button>
                      {editingId && (
                        <button
                          type="button"
                          onClick={resetForms}
                          className="rounded-xl border border-white/15 px-3 py-2 text-xs text-slate-300 cursor-pointer"
                        >
                          {gs.builder.cancel}
                        </button>
                      )}
                    </div>
                  </form>
                )}

                {activeRound === 3 && (
                  <form onSubmit={handleSaveR3} className="space-y-2.5">
                    <textarea
                      rows={2}
                      value={r3Prompt}
                      onChange={(e) => setR3Prompt(e.target.value)}
                      placeholder={gs.builder.promptLabel}
                      className="w-full rounded-xl border border-cyan-500/25 bg-[#060B19] px-3 py-2 text-sm text-white"
                      required
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={r3MediaType}
                        onChange={(e) => setR3MediaType(e.target.value as MediaType)}
                        className="rounded-xl border border-cyan-500/25 bg-[#060B19] px-3 py-2 text-xs text-white"
                      >
                        <option value="none">{gs.builder.noMedia}</option>
                        <option value="image">{gs.builder.imageMedia}</option>
                        <option value="audio">{gs.builder.audioMedia}</option>
                        <option value="video">{gs.builder.videoMedia}</option>
                      </select>
                      {r3MediaType !== "none" && (
                        <label className="flex items-center justify-center gap-1.5 rounded-xl border border-cyan-400/35 bg-cyan-500/10 px-3 py-2 text-xs font-semibold text-cyan-200 cursor-pointer">
                          <Upload className="h-3.5 w-3.5" />
                          <span>{gs.builder.uploadFileOrUrl}</span>
                          <input
                            type="file"
                            accept={
                              r3MediaType === "image"
                                ? "image/*"
                                : r3MediaType === "audio"
                                  ? "audio/*"
                                  : "video/*"
                            }
                            onChange={handleFileUpload}
                            className="hidden"
                          />
                        </label>
                      )}
                    </div>
                    {r3MediaType !== "none" && (
                      <input
                        value={r3MediaUrl}
                        onChange={(e) => setR3MediaUrl(e.target.value)}
                        placeholder={gs.builder.mediaUrlLabel}
                        className="w-full rounded-xl border border-cyan-500/25 bg-[#060B19] px-3 py-2 text-xs text-white"
                      />
                    )}
                    <div className="grid grid-cols-2 gap-2">
                      {r3Opts.map((opt, idx) => (
                        <input
                          key={idx}
                          value={opt}
                          onChange={(e) => {
                            const next = [...r3Opts] as [string, string, string, string];
                            next[idx] = e.target.value;
                            setR3Opts(next);
                          }}
                          placeholder={`${gs.builder.optionLabel} ${idx + 1}`}
                          className="rounded-xl border border-cyan-500/25 bg-[#060B19] px-3 py-1.5 text-xs text-white"
                          required
                        />
                      ))}
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
                      <span>{gs.builder.correctOptionLabel}:</span>
                      {([0, 1, 2, 3] as const).map((idx) => (
                        <label key={idx} className="inline-flex items-center gap-1 cursor-pointer">
                          <input
                            type="radio"
                            checked={r3Correct === idx}
                            onChange={() => setR3Correct(idx)}
                          />
                          <span>{idx + 1}</span>
                        </label>
                      ))}
                    </div>
                    <input
                      value={r3Direct}
                      onChange={(e) => setR3Direct(e.target.value)}
                      placeholder={gs.builder.directAnswerLabel}
                      className="w-full rounded-xl border border-cyan-500/25 bg-[#060B19] px-3 py-2 text-xs text-white"
                    />
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        disabled={saving}
                        className="rounded-xl bg-[#FFD700] px-4 py-2 text-xs font-extrabold text-[#060B19] cursor-pointer"
                      >
                        {gs.builder.saveQuestion}
                      </button>
                      {editingId && (
                        <button
                          type="button"
                          onClick={resetForms}
                          className="rounded-xl border border-white/15 px-3 py-2 text-xs text-slate-300 cursor-pointer"
                        >
                          {gs.builder.cancel}
                        </button>
                      )}
                    </div>
                  </form>
                )}

                {activeRound === 4 && (
                  <form onSubmit={handleSaveR4} className="space-y-3">
                    <textarea
                      rows={3}
                      value={r4Riddle}
                      onChange={(e) => setR4Riddle(e.target.value)}
                      placeholder={gs.builder.riddleLabel}
                      className="w-full rounded-xl border border-cyan-500/25 bg-[#060B19] px-3 py-2 text-sm text-white"
                      required
                    />
                    <input
                      value={r4Hint}
                      onChange={(e) => setR4Hint(e.target.value)}
                      placeholder={gs.builder.hintLabel}
                      className="w-full rounded-xl border border-cyan-500/25 bg-[#060B19] px-3 py-2 text-xs text-white"
                    />
                    <input
                      value={r4Answer}
                      onChange={(e) => setR4Answer(e.target.value)}
                      placeholder={gs.builder.answerLabel}
                      className="w-full rounded-xl border border-cyan-500/25 bg-[#060B19] px-3 py-2 text-sm text-white"
                      required
                    />
                    <input
                      value={r4Aliases}
                      onChange={(e) => setR4Aliases(e.target.value)}
                      placeholder={gs.builder.aliasesLabel}
                      className="w-full rounded-xl border border-cyan-500/25 bg-[#060B19] px-3 py-2 text-xs text-white"
                    />
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        disabled={saving}
                        className="rounded-xl bg-[#FFD700] px-4 py-2 text-xs font-extrabold text-[#060B19] cursor-pointer"
                      >
                        {gs.builder.saveQuestion}
                      </button>
                      {editingId && (
                        <button
                          type="button"
                          onClick={resetForms}
                          className="rounded-xl border border-white/15 px-3 py-2 text-xs text-slate-300 cursor-pointer"
                        >
                          {gs.builder.cancel}
                        </button>
                      )}
                    </div>
                  </form>
                )}

                {activeRound === 5 && (
                  <form onSubmit={handleSaveR5} className="space-y-3">
                    <textarea
                      rows={2}
                      value={r5Prompt}
                      onChange={(e) => setR5Prompt(e.target.value)}
                      placeholder={gs.builder.promptLabel}
                      className="w-full rounded-xl border border-cyan-500/25 bg-[#060B19] px-3 py-2 text-sm text-white"
                      required
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        value={r5Opt0}
                        onChange={(e) => setR5Opt0(e.target.value)}
                        placeholder={`${gs.builder.optionLabel} 1`}
                        className="rounded-xl border border-cyan-500/25 bg-[#060B19] px-3 py-2 text-sm text-white"
                        required
                      />
                      <input
                        value={r5Opt1}
                        onChange={(e) => setR5Opt1(e.target.value)}
                        placeholder={`${gs.builder.optionLabel} 2`}
                        className="rounded-xl border border-cyan-500/25 bg-[#060B19] px-3 py-2 text-sm text-white"
                        required
                      />
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-300">
                      <span>{gs.builder.correctOptionLabel}:</span>
                      {([0, 1] as const).map((idx) => (
                        <label key={idx} className="inline-flex items-center gap-1 cursor-pointer">
                          <input
                            type="radio"
                            checked={r5Correct === idx}
                            onChange={() => setR5Correct(idx)}
                          />
                          <span>{gs.builder.optionLabel} {idx + 1}</span>
                        </label>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        disabled={saving}
                        className="rounded-xl bg-[#FFD700] px-4 py-2 text-xs font-extrabold text-[#060B19] cursor-pointer"
                      >
                        {gs.builder.saveQuestion}
                      </button>
                      {editingId && (
                        <button
                          type="button"
                          onClick={resetForms}
                          className="rounded-xl border border-white/15 px-3 py-2 text-xs text-slate-300 cursor-pointer"
                        >
                          {gs.builder.cancel}
                        </button>
                      )}
                    </div>
                  </form>
                )}
              </div>

              {/* Right: Saved Questions List */}
              <div className="space-y-2.5 overflow-y-auto pr-1 max-h-[55vh]">
                {activeRound === 1 &&
                  pack.round1.map((q, idx) => (
                    <div
                      key={q.id}
                      className="rounded-xl border border-cyan-500/20 bg-[#0B1328] p-3.5 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-bold text-white">
                          {idx + 1}. {q.prompt}
                        </p>
                        <div className="flex shrink-0 gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(q.id);
                              setR1Prompt(q.prompt);
                              setR1Opt0(q.options[0]);
                              setR1Opt1(q.options[1]);
                              setR1Correct(q.correctIndex);
                            }}
                            className="rounded-lg bg-cyan-500/15 p-1.5 text-cyan-200 cursor-pointer"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(1, q.id)}
                            className="rounded-lg bg-rose-500/15 p-1.5 text-rose-300 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="mt-1.5 text-emerald-300 flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" /> {q.options[q.correctIndex]} (vs{" "}
                        {q.options[q.correctIndex === 0 ? 1 : 0]})
                      </p>
                    </div>
                  ))}

                {activeRound === 2 &&
                  pack.round2.map((q, idx) => (
                    <div
                      key={q.id}
                      className="rounded-xl border border-cyan-500/20 bg-[#0B1328] p-3.5 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-bold text-[#FFD700]">
                          {idx + 1}. {q.targetAnswer}
                        </p>
                        <div className="flex shrink-0 gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(q.id);
                              setR2Answer(q.targetAnswer);
                              setR2Aliases(q.acceptedAliases.join(", "));
                              setR2Clues(q.clues);
                            }}
                            className="rounded-lg bg-cyan-500/15 p-1.5 text-cyan-200 cursor-pointer"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(2, q.id)}
                            className="rounded-lg bg-rose-500/15 p-1.5 text-rose-300 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="mt-1 text-slate-300">Clue 1: {q.clues[0]}</p>
                    </div>
                  ))}

                {activeRound === 3 &&
                  pack.round3.map((q, idx) => (
                    <div
                      key={q.id}
                      className="rounded-xl border border-cyan-500/20 bg-[#0B1328] p-3.5 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-bold text-white">
                          {idx + 1}. [{q.mediaType.toUpperCase()}] {q.prompt}
                        </p>
                        <div className="flex shrink-0 gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(q.id);
                              setR3Prompt(q.prompt);
                              setR3MediaType(q.mediaType);
                              setR3MediaUrl(q.mediaUrl || "");
                              setR3Opts(q.options);
                              setR3Correct(q.correctIndex);
                              setR3Direct(q.directAnswer);
                            }}
                            className="rounded-lg bg-cyan-500/15 p-1.5 text-cyan-200 cursor-pointer"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(3, q.id)}
                            className="rounded-lg bg-rose-500/15 p-1.5 text-rose-300 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="mt-1 text-emerald-300">{q.options[q.correctIndex]}</p>
                    </div>
                  ))}

                {activeRound === 4 &&
                  pack.round4.map((q, idx) => (
                    <div
                      key={q.id}
                      className="rounded-xl border border-cyan-500/20 bg-[#0B1328] p-3.5 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-bold text-white">
                          {idx + 1}. {q.riddle}
                        </p>
                        <div className="flex shrink-0 gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(q.id);
                              setR4Riddle(q.riddle);
                              setR4Hint(q.hint || "");
                              setR4Answer(q.answer);
                              setR4Aliases(q.acceptedAliases.join(", "));
                            }}
                            className="rounded-lg bg-cyan-500/15 p-1.5 text-cyan-200 cursor-pointer"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(4, q.id)}
                            className="rounded-lg bg-rose-500/15 p-1.5 text-rose-300 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="mt-1 text-emerald-300">{q.answer}</p>
                    </div>
                  ))}

                {activeRound === 5 &&
                  pack.round5.map((q, idx) => (
                    <div
                      key={q.id}
                      className="rounded-xl border border-cyan-500/20 bg-[#0B1328] p-3.5 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-bold text-white">
                          {idx + 1}. {q.prompt}
                        </p>
                        <div className="flex shrink-0 gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(q.id);
                              setR5Prompt(q.prompt);
                              setR5Opt0(q.options?.[0] || q.answer);
                              setR5Opt1(q.options?.[1] || "");
                              setR5Correct(q.correctIndex ?? 0);
                            }}
                            className="rounded-lg bg-cyan-500/15 p-1.5 text-cyan-200 cursor-pointer"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(5, q.id)}
                            className="rounded-lg bg-rose-500/15 p-1.5 text-rose-300 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="mt-1 text-emerald-300">
                        {q.options ? `${q.options[q.correctIndex]} (vs ${q.options[q.correctIndex === 0 ? 1 : 0]})` : q.answer}
                      </p>
                    </div>
                  ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
