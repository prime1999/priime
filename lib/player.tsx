"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

export interface Track {
  id: string;
  showId: string;
  show: string;
  title: string;
  audio: string;
  cover?: string;
  slug: string;
}

interface PlayerContext {
  current: Track | null;
  queue: Track[];
  playing: boolean;
  loading: boolean;
  position: number;
  duration: number;
  rate: number;
  volume: number;
  play: (track: Track, queue?: Track[]) => void;
  toggle: () => void;
  seek: (seconds: number) => void;
  skip: (delta: number) => void;
  next: () => void;
  prev: () => void;
  setRate: (rate: number) => void;
  setVolume: (volume: number) => void;
  /** Where the listener stopped in an episode (seconds), 0 if never played. */
  progress: (id: string) => number;
}

const Ctx = createContext<PlayerContext | null>(null);

const STATE_KEY = "priime:player";
const PROGRESS_KEY = "priime:progress";

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

/**
 * One audio player for the whole desktop. It lives above every window, so
 * closing or minimizing the Podcast app never stops the episode.
 */
export function PlayerProvider({ children }: { children: ReactNode }) {
  const audio = useRef<HTMLAudioElement>(null);
  const progressMap = useRef<Record<string, number>>({});
  const lastSaved = useRef(0);
  const pendingSeek = useRef(0);

  const [current, setCurrent] = useState<Track | null>(null);
  const [queue, setQueue] = useState<Track[]>([]);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rate, setRateState] = useState(1);
  const [volume, setVolumeState] = useState(1);

  /* ── restore the last episode, paused, at the same spot ── */
  useEffect(() => {
    progressMap.current = readJson(PROGRESS_KEY, {});
    const saved = readJson<{ track?: Track; rate?: number; volume?: number }>(STATE_KEY, {});
    if (saved.rate) setRateState(saved.rate);
    if (typeof saved.volume === "number") setVolumeState(saved.volume);

    const el = audio.current;
    if (saved.track && el) {
      setCurrent(saved.track);
      el.src = saved.track.audio;
      pendingSeek.current = progressMap.current[saved.track.id] ?? 0;
    }
  }, []);

  useEffect(() => {
    if (audio.current) audio.current.playbackRate = rate;
  }, [rate]);
  useEffect(() => {
    if (audio.current) audio.current.volume = volume;
  }, [volume]);

  const saveProgress = useCallback((track: Track | null, seconds: number) => {
    if (!track) return;
    progressMap.current[track.id] = seconds;
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(progressMap.current));
    } catch {
      /* ignore */
    }
  }, []);

  const play = useCallback(
    (track: Track, nextQueue?: Track[]) => {
      const el = audio.current;
      if (!el) return;
      if (nextQueue) setQueue(nextQueue);

      if (current?.id === track.id && el.src) {
        void el.play();
        return;
      }

      setCurrent(track);
      setPosition(0);
      setDuration(0);
      setLoading(true);
      el.src = track.audio;
      const resume = progressMap.current[track.id] ?? 0;
      pendingSeek.current = resume > 5 ? resume : 0;
      el.playbackRate = rate;
      void el.play().catch(() => setLoading(false));
      try {
        localStorage.setItem(STATE_KEY, JSON.stringify({ track, rate, volume }));
      } catch {
        /* ignore */
      }
    },
    [current, rate, volume],
  );

  const toggle = useCallback(() => {
    const el = audio.current;
    if (!el || !current) return;
    if (el.paused) void el.play();
    else el.pause();
  }, [current]);

  const seek = useCallback((seconds: number) => {
    const el = audio.current;
    if (!el) return;
    el.currentTime = Math.max(0, Math.min(seconds, el.duration || seconds));
    setPosition(el.currentTime);
  }, []);

  const skip = useCallback((delta: number) => seek((audio.current?.currentTime ?? 0) + delta), [seek]);

  const step = useCallback(
    (direction: 1 | -1) => {
      if (!current) return;
      const i = queue.findIndex((t) => t.id === current.id);
      const target = queue[i + direction];
      if (target) play(target);
      else if (direction === -1) seek(0);
    },
    [current, queue, play, seek],
  );

  const next = useCallback(() => step(1), [step]);
  const prev = useCallback(() => {
    // Like most players: a second press goes back, the first restarts the episode.
    if ((audio.current?.currentTime ?? 0) > 4) seek(0);
    else step(-1);
  }, [step, seek]);

  const setRate = useCallback((value: number) => setRateState(value), []);
  const setVolume = useCallback((value: number) => setVolumeState(Math.max(0, Math.min(1, value))), []);
  const progress = useCallback((id: string) => progressMap.current[id] ?? 0, []);

  /* ── lock screen / headphone / keyboard media controls ── */
  useEffect(() => {
    if (!current || !("mediaSession" in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: current.title,
      artist: current.show,
      artwork: current.cover ? [{ src: current.cover, sizes: "512x512" }] : [],
    });
    navigator.mediaSession.setActionHandler("play", () => void audio.current?.play());
    navigator.mediaSession.setActionHandler("pause", () => audio.current?.pause());
    navigator.mediaSession.setActionHandler("seekbackward", () => skip(-15));
    navigator.mediaSession.setActionHandler("seekforward", () => skip(30));
    navigator.mediaSession.setActionHandler("previoustrack", prev);
    navigator.mediaSession.setActionHandler("nexttrack", next);
  }, [current, skip, prev, next]);

  const value = useMemo<PlayerContext>(
    () => ({ current, queue, playing, loading, position, duration, rate, volume, play, toggle, seek, skip, next, prev, setRate, setVolume, progress }),
    [current, queue, playing, loading, position, duration, rate, volume, play, toggle, seek, skip, next, prev, setRate, setVolume, progress],
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      <audio
        ref={audio}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => {
          setPlaying(false);
          saveProgress(current, audio.current?.currentTime ?? 0);
        }}
        onWaiting={() => setLoading(true)}
        onCanPlay={() => setLoading(false)}
        onLoadedMetadata={(e) => {
          setDuration(e.currentTarget.duration || 0);
          if (pendingSeek.current > 0) {
            e.currentTarget.currentTime = pendingSeek.current;
            pendingSeek.current = 0;
          }
        }}
        onTimeUpdate={(e) => {
          const t = e.currentTarget.currentTime;
          setPosition(t);
          if (Date.now() - lastSaved.current > 5000) {
            lastSaved.current = Date.now();
            saveProgress(current, t);
          }
        }}
        onEnded={() => {
          saveProgress(current, 0);
          next();
        }}
        className="hidden"
      />
    </Ctx.Provider>
  );
}

export function usePlayer() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("usePlayer must be used inside <PlayerProvider>");
  return ctx;
}

export const formatTime = (seconds: number) => {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const s = Math.floor(seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
};
