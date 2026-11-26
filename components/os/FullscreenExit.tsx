"use client";

import { useEffect, useRef, useState } from "react";
import { PiXBold } from "react-icons/pi";
import { exitFullscreen, useFullscreen } from "@/lib/fullscreen";
import { useMediaQuery, usePanel } from "@/lib/hooks";
import Portal from "./Portal";

const FROM = { y: -70, opacity: 0, scale: 0.96 };

/**
 * While in full screen: an "X" pill drops in from the top for a few seconds,
 * then tucks away. Move the mouse to the very top edge to bring it back.
 * On touch screens a small X stays visible instead.
 */
export default function FullscreenExit() {
  const { active } = useFullscreen();
  const touch = useMediaQuery("(pointer: coarse)");
  const [visible, setVisible] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  const show = (hideAfterMs?: number) => {
    window.clearTimeout(timer.current);
    setVisible(true);
    if (hideAfterMs) timer.current = window.setTimeout(() => setVisible(false), hideAfterMs);
  };

  useEffect(() => {
    if (active) show(3800);
    else {
      window.clearTimeout(timer.current);
      setVisible(false);
    }
    return () => window.clearTimeout(timer.current);
  }, [active]);

  const { ref, mounted } = usePanel(active && visible, FROM);

  if (!active) return null;

  return (
    <Portal>
      {/* invisible strip along the top edge: hover it to reveal the X */}
      <div className="fixed inset-x-0 top-0 z-[90] h-3" onPointerEnter={() => show(2600)} />

      {mounted && (
        <div className="pointer-events-none fixed inset-x-0 top-3 z-[95] flex justify-center px-3">
          <div
            ref={ref}
            onPointerEnter={() => show()}
            onPointerLeave={() => show(1400)}
            className="mica pointer-events-auto flex items-center gap-3 rounded-full py-1.5 pl-5 pr-1.5 text-sm"
          >
            <span className="text-fog/85">
              Press <kbd className="rounded border border-white/20 px-1.5 text-xs">Esc</kbd> or click the X to exit
              full screen
            </span>
            <button
              type="button"
              onClick={() => void exitFullscreen()}
              aria-label="Exit full screen"
              className="grid size-8 place-items-center rounded-full bg-white/10 outline-none transition-colors hover:bg-[#c42b1c] focus-visible:ring-2 focus-visible:ring-sun"
            >
              <PiXBold className="size-4" />
            </button>
          </div>
        </div>
      )}

      {touch && !mounted && (
        <button
          type="button"
          onClick={() => void exitFullscreen()}
          aria-label="Exit full screen"
          className="mica fixed right-3 top-3 z-[95] grid size-9 place-items-center rounded-full opacity-70"
        >
          <PiXBold className="size-4" />
        </button>
      )}
    </Portal>
  );
}
