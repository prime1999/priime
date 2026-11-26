"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";

/** useLayoutEffect that doesn't warn during server rendering. */
export const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const CLEAR = "transform,opacity,translate,scale,rotate";

export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [query]);

  return matches;
}

/** Touch screens and phone-sized windows: one tap opens things (double-click is unreliable there). */
export function useTapToOpen() {
  return useMediaQuery("(pointer: coarse), (max-width: 767px)");
}

/** Current time, ticking. null on the server and first render. */
export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);

  return now;
}

/**
 * Keeps a panel mounted while it animates out.
 * Attach `ref` to the panel; render it only while `mounted` is true.
 */
export function usePanel(open: boolean, from: gsap.TweenVars = { y: 18, opacity: 0, scale: 0.97 }) {
  const ref = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(open);

  useEffect(() => {
    if (open) setMounted(true);
  }, [open]);

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!mounted || !el) return;

    if (open) {
      gsap.fromTo(el, from, {
        y: 0,
        opacity: 1,
        scale: 1,
        duration: 0.28,
        ease: "power3.out",
        clearProps: CLEAR,
      });
    } else {
      gsap.to(el, {
        ...from,
        duration: 0.18,
        ease: "power2.in",
        onComplete: () => setMounted(false),
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, mounted]);

  return { ref, mounted };
}

export const CLEAR_PROPS = CLEAR;
