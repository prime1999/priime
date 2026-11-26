"use client";

import { useCallback, useEffect, useState } from "react";

/* Full screen uses the browser's Fullscreen API.
 *  - It can only start from a real click or key press (browsers enforce this).
 *  - Esc always leaves full screen. That is built into the browser.
 *  - iPhone Safari does not allow it for web pages, so the buttons hide there.
 */

type FsDoc = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
  webkitFullscreenEnabled?: boolean;
};
type FsEl = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };

export function isFullscreenSupported(): boolean {
  if (typeof document === "undefined") return false;
  const doc = document as FsDoc;
  const el = document.documentElement as FsEl;
  return (
    Boolean(doc.fullscreenEnabled || doc.webkitFullscreenEnabled) &&
    Boolean(el.requestFullscreen || el.webkitRequestFullscreen)
  );
}

export function isFullscreen(): boolean {
  const doc = document as FsDoc;
  return Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);
}

export async function enterFullscreen() {
  try {
    const el = document.documentElement as FsEl;
    if (el.requestFullscreen) await el.requestFullscreen({ navigationUI: "hide" });
    else await el.webkitRequestFullscreen?.();
  } catch {
    /* the browser refused (not a user gesture, or blocked): stay as is */
  }
}

export async function exitFullscreen() {
  try {
    const doc = document as FsDoc;
    if (doc.exitFullscreen) await doc.exitFullscreen();
    else await doc.webkitExitFullscreen?.();
  } catch {
    /* ignore */
  }
}

export function toggleFullscreen() {
  return isFullscreen() ? exitFullscreen() : enterFullscreen();
}

/** Live full-screen state, so buttons and the exit "X" stay in sync with Esc. */
export function useFullscreen() {
  const [active, setActive] = useState(false);
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    setSupported(isFullscreenSupported());
    const sync = () => setActive(isFullscreen());
    sync();
    document.addEventListener("fullscreenchange", sync);
    document.addEventListener("webkitfullscreenchange", sync);
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      document.removeEventListener("webkitfullscreenchange", sync);
    };
  }, []);

  const toggle = useCallback(() => void toggleFullscreen(), []);

  return { active, supported, toggle };
}
