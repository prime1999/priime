"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { APPS, TASKBAR_H, getApp, type AppId } from "@/lib/app-meta";

/* ───────────── types ───────────── */

export type Phase = "boot" | "lock" | "unlocking" | "desktop" | "sleep" | "off";
export type Panel = "start" | "search" | "quick" | "calendar" | "assistant" | null;
export type Params = Record<string, unknown>;

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface WinState extends Rect {
  id: AppId;
  open: boolean;
  minimized: boolean;
  maximized: boolean;
  /** Stacking order. The highest open window is the focused one. */
  z: number;
  params: Params;
}

interface State {
  wins: Record<AppId, WinState>;
  zTop: number;
}

type Action =
  | { type: "open"; id: AppId; params?: Params; vw: number; vh: number }
  | { type: "close"; id: AppId }
  | { type: "minimize"; id: AppId }
  | { type: "minimizeAll" }
  | { type: "toggleMax"; id: AppId }
  | { type: "focus"; id: AppId }
  | { type: "rect"; id: AppId; rect: Rect }
  | { type: "reset" };

/* ───────────── reducer ───────────── */

function freshWindow(id: AppId): WinState {
  const meta = getApp(id);
  return {
    id,
    open: false,
    minimized: false,
    maximized: false,
    z: 0,
    x: 0,
    y: 0,
    w: meta.w,
    h: meta.h,
    params: {},
  };
}

function initialState(): State {
  const wins = {} as Record<AppId, WinState>;
  for (const app of APPS) wins[app.id] = freshWindow(app.id);
  return { wins, zTop: 10 };
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "open": {
      const current = state.wins[action.id];
      const z = state.zTop + 1;

      if (current.open) {
        return {
          zTop: z,
          wins: {
            ...state.wins,
            [action.id]: {
              ...current,
              minimized: false,
              z,
              params: action.params ? { ...current.params, ...action.params } : current.params,
            },
          },
        };
      }

      const meta = getApp(action.id);
      const w = Math.min(meta.w, action.vw - 24);
      const h = Math.min(meta.h, action.vh - TASKBAR_H - 24);
      const openCount = Object.values(state.wins).filter((win) => win.open).length;
      const offset = (openCount % 5) * 30 - 60;

      return {
        zTop: z,
        wins: {
          ...state.wins,
          [action.id]: {
            ...current,
            open: true,
            minimized: false,
            maximized: false,
            z,
            w,
            h,
            x: Math.max(8, Math.round((action.vw - w) / 2 + offset)),
            y: Math.max(8, Math.round((action.vh - TASKBAR_H - h) / 2 + offset / 2)),
            params: action.params ?? {},
          },
        },
      };
    }

    case "close":
      return { ...state, wins: { ...state.wins, [action.id]: freshWindow(action.id) } };

    case "minimize":
      return {
        ...state,
        wins: { ...state.wins, [action.id]: { ...state.wins[action.id], minimized: true } },
      };

    case "minimizeAll": {
      const wins = { ...state.wins };
      for (const id of Object.keys(wins) as AppId[]) {
        if (wins[id].open) wins[id] = { ...wins[id], minimized: true };
      }
      return { ...state, wins };
    }

    case "toggleMax":
      return {
        ...state,
        wins: {
          ...state.wins,
          [action.id]: { ...state.wins[action.id], maximized: !state.wins[action.id].maximized },
        },
      };

    case "focus": {
      const z = state.zTop + 1;
      return {
        zTop: z,
        wins: { ...state.wins, [action.id]: { ...state.wins[action.id], z } },
      };
    }

    case "rect":
      return {
        ...state,
        wins: { ...state.wins, [action.id]: { ...state.wins[action.id], ...action.rect } },
      };

    case "reset":
      return initialState();
  }
}

/* ───────────── context ───────────── */

interface OSContext {
  phase: Phase;
  setPhase: (phase: Phase) => void;

  wins: Record<AppId, WinState>;
  /** The focused window: the top-most one that is open and not minimized. */
  activeId: AppId | null;
  openApp: (id: AppId, params?: Params) => void;
  closeApp: (id: AppId) => void;
  minimizeApp: (id: AppId) => void;
  minimizeAll: () => void;
  /** Show desktop: hides every window, and a second call brings them back. */
  toggleDesktop: () => void;
  toggleMax: (id: AppId) => void;
  focusApp: (id: AppId) => void;
  setRect: (id: AppId, rect: Rect) => void;

  panel: Panel;
  togglePanel: (panel: Exclude<Panel, null>) => void;
  closePanel: () => void;
  query: string;
  setQuery: (query: string) => void;
  openSearch: (query?: string) => void;

  lock: () => void;
  sleep: () => void;
  shutdown: () => void;
  restart: () => void;
}

const Ctx = createContext<OSContext | null>(null);

export function OSProvider({ children, initialPhase = "boot" }: { children: ReactNode; initialPhase?: Phase }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  const [phase, setPhase] = useState<Phase>(initialPhase);
  const [panel, setPanel] = useState<Panel>(null);
  const [query, setQuery] = useState("");

  const closePanel = useCallback(() => setPanel(null), []);

  const winsRef = useRef(state.wins);
  winsRef.current = state.wins;
  const hiddenByDesktop = useRef<AppId[]>([]);

  const openApp = useCallback((id: AppId, params?: Params) => {
    setPanel(null);
    dispatch({ type: "open", id, params, vw: window.innerWidth, vh: window.innerHeight });
  }, []);

  const closeApp = useCallback((id: AppId) => dispatch({ type: "close", id }), []);
  const minimizeApp = useCallback((id: AppId) => dispatch({ type: "minimize", id }), []);
  const minimizeAll = useCallback(() => {
    setPanel(null);
    dispatch({ type: "minimizeAll" });
  }, []);
  const toggleDesktop = useCallback(() => {
    setPanel(null);
    const visible = (Object.keys(winsRef.current) as AppId[]).filter(
      (id) => winsRef.current[id].open && !winsRef.current[id].minimized,
    );

    if (visible.length > 0) {
      hiddenByDesktop.current = visible;
      dispatch({ type: "minimizeAll" });
      return;
    }

    for (const id of hiddenByDesktop.current) {
      if (winsRef.current[id].open) {
        dispatch({ type: "open", id, vw: window.innerWidth, vh: window.innerHeight });
      }
    }
    hiddenByDesktop.current = [];
  }, []);

  const toggleMax = useCallback((id: AppId) => dispatch({ type: "toggleMax", id }), []);
  const focusApp = useCallback((id: AppId) => dispatch({ type: "focus", id }), []);
  const setRect = useCallback((id: AppId, rect: Rect) => dispatch({ type: "rect", id, rect }), []);

  const togglePanel = useCallback((next: Exclude<Panel, null>) => {
    setPanel((current) => (current === next ? null : next));
  }, []);

  const openSearch = useCallback((next?: string) => {
    setQuery(next ?? "");
    setPanel("search");
  }, []);

  const lock = useCallback(() => {
    setPanel(null);
    setPhase("lock");
  }, []);

  const sleep = useCallback(() => {
    setPanel(null);
    setPhase("sleep");
  }, []);

  const shutdown = useCallback(() => {
    setPanel(null);
    dispatch({ type: "reset" });
    setPhase("off");
  }, []);

  const restart = useCallback(() => {
    setPanel(null);
    dispatch({ type: "reset" });
    try {
      sessionStorage.removeItem("priime:booted");
    } catch {
      /* private mode: boot simply plays again */
    }
    setPhase("boot");
  }, []);

  const activeId = useMemo(() => {
    let top: WinState | null = null;
    for (const win of Object.values(state.wins)) {
      if (win.open && !win.minimized && (!top || win.z > top.z)) top = win;
    }
    return top ? top.id : null;
  }, [state.wins]);

  const value = useMemo<OSContext>(
    () => ({
      phase,
      setPhase,
      wins: state.wins,
      activeId,
      openApp,
      closeApp,
      minimizeApp,
      minimizeAll,
      toggleDesktop,
      toggleMax,
      focusApp,
      setRect,
      panel,
      togglePanel,
      closePanel,
      query,
      setQuery,
      openSearch,
      lock,
      sleep,
      shutdown,
      restart,
    }),
    [
      phase, state.wins, activeId, openApp, closeApp, minimizeApp, minimizeAll, toggleDesktop, toggleMax,
      focusApp, setRect, panel, togglePanel, closePanel, query, openSearch, lock, sleep, shutdown, restart,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useOS() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useOS must be used inside <OSProvider>");
  return ctx;
}
