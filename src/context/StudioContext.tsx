"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { AppLanguage } from "@/types/game";
import { TRANSLATIONS, TranslationBundle } from "@/lib/i18n";
import { studioSound } from "@/lib/sound";
import { isFirebaseConfigured } from "@/lib/firebase";

interface StudioContextValue {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  t: TranslationBundle;
  muted: boolean;
  toggleMute: () => void;
  firebaseReady: boolean;
}

const StudioContext = createContext<StudioContextValue | null>(null);

const LANG_KEY = "dadagiri_lang_v1";
const MUTE_KEY = "dadagiri_muted_v1";

export function StudioProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<AppLanguage>("bn");
  const [muted, setMuted] = useState(false);
  const firebaseReady = isFirebaseConfigured();

  useEffect(() => {
    const savedLang = localStorage.getItem(LANG_KEY) as AppLanguage | null;
    if (savedLang && (savedLang === "bn" || savedLang === "en" || savedLang === "hi")) {
      setLanguageState(savedLang);
    }
    const savedMute = localStorage.getItem(MUTE_KEY);
    if (savedMute === "true") {
      setMuted(true);
      studioSound.setMuted(true);
    }
  }, []);

  const setLanguage = (lang: AppLanguage) => {
    setLanguageState(lang);
    localStorage.setItem(LANG_KEY, lang);
    studioSound.playClick();
  };

  const toggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      studioSound.setMuted(next);
      localStorage.setItem(MUTE_KEY, String(next));
      if (!next) studioSound.playClick();
      return next;
    });
  };

  return (
    <StudioContext.Provider
      value={{
        language,
        setLanguage,
        t: TRANSLATIONS[language],
        muted,
        toggleMute,
        firebaseReady,
      }}
    >
      {children}
    </StudioContext.Provider>
  );
}

export function useStudio() {
  const ctx = useContext(StudioContext);
  if (!ctx) {
    throw new Error("useStudio must be used inside StudioProvider");
  }
  return ctx;
}
