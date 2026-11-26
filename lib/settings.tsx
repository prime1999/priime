"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import gsap from "gsap";
import { site } from "@/data/site";

export interface Settings {
  accent: string;
  /** How much the wallpaper is darkened, 0 to 60. */
  dim: number;
  widgets: boolean;
  reduceMotion: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  accent: site.accents[0].id,
  dim: 8,
  widgets: true,
  reduceMotion: false,
};

const KEY = "priime:settings";

interface SettingsContext {
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
  reset: () => void;
}

const Ctx = createContext<SettingsContext | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);

  // Load saved settings after mount (keeps server and client HTML identical).
  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(saved) });
    } catch {
      /* ignore bad or blocked storage */
    }
  }, []);

  // Apply the accent colour everywhere through one CSS variable.
  useEffect(() => {
    const accent = site.accents.find((a) => a.id === settings.accent) ?? site.accents[0];
    document.documentElement.style.setProperty("--sun", accent.value);
  }, [settings.accent]);

  // Reduced motion: respect the OS setting or the in-app switch.
  useEffect(() => {
    const prefers = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.globalTimeline.timeScale(settings.reduceMotion || prefers ? 100 : 1);
  }, [settings.reduceMotion]);

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((current) => {
      const next = { ...current, ...patch };
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const reset = useCallback(() => update(DEFAULT_SETTINGS), [update]);

  const value = useMemo(() => ({ settings, update, reset }), [settings, update, reset]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSettings() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useSettings must be used inside <SettingsProvider>");
  return ctx;
}
