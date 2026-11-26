"use client";

import { PiPauseFill, PiPlayFill } from "react-icons/pi";
import { usePlayer } from "@/lib/player";
import { useOS } from "@/lib/os-store";

/** The little player in the taskbar. It keeps playing after the Podcast window is closed. */
export default function MiniPlayer() {
  const { current, playing, toggle, position, duration } = usePlayer();
  const { openApp } = useOS();
  if (!current) return null;

  const pct = duration ? (position / duration) * 100 : 0;

  return (
    <div className="relative mr-1 flex h-10 items-center overflow-hidden rounded-md bg-white/[0.07]">
      <button
        type="button"
        aria-label={playing ? "Pause" : "Play"}
        onClick={toggle}
        className="grid size-10 shrink-0 place-items-center outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-sun"
      >
        {playing ? <PiPauseFill className="size-5" /> : <PiPlayFill className="size-5" />}
      </button>
      <button
        type="button"
        onClick={() => openApp("podcast", { show: current.showId })}
        className="hidden max-w-[150px] pr-3 text-left outline-none hover:text-sun focus-visible:ring-2 focus-visible:ring-sun lg:block"
      >
        <span className="block truncate text-[12.5px] font-medium leading-tight">{current.title}</span>
        <span className="block truncate text-[11px] leading-tight text-fog/55">{current.show}</span>
      </button>
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 bg-white/10">
        <span className="block h-full bg-sun" style={{ width: `${pct}%` }} />
      </span>
    </div>
  );
}
