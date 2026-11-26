"use client";

import { useEffect } from "react";
import { PiPowerBold } from "react-icons/pi";
import { useOS } from "@/lib/os-store";

/** Sleep (any key wakes it) and Shut down (press the button to start again). */
export default function OffScreen({ mode }: { mode: "sleep" | "off" }) {
  const { setPhase, restart } = useOS();

  useEffect(() => {
    if (mode !== "sleep") return;
    const wake = () => setPhase("lock");
    window.addEventListener("keydown", wake);
    return () => window.removeEventListener("keydown", wake);
  }, [mode, setPhase]);

  return (
    <div
      className="absolute inset-0 z-[110] grid place-items-center bg-black"
      onClick={() => mode === "sleep" && setPhase("lock")}
      role="status"
      aria-label={mode === "sleep" ? "Sleeping" : "Powered off"}
    >
      {mode === "off" ? (
        <button
          type="button"
          onClick={restart}
          className="flex flex-col items-center gap-4 rounded-2xl p-6 text-white/70 outline-none transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-sun"
        >
          <span className="grid size-16 place-items-center rounded-full border border-white/25">
            <PiPowerBold className="size-7" />
          </span>
          <span className="text-sm">Press to turn on</span>
        </button>
      ) : (
        <p className="text-sm text-white/25">Click or press any key to wake</p>
      )}
    </div>
  );
}
