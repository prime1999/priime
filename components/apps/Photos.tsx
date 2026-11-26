"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import gsap from "gsap";
import { PiCaretLeftBold, PiCaretRightBold } from "react-icons/pi";
import { PICTURES, TESTIMONIAL_PICTURES, type Picture } from "@/lib/fs";
import type { AppProps } from "./ui";

const SETS: Record<string, Picture[]> = {
  testimonials: TESTIMONIAL_PICTURES,
  pictures: PICTURES,
};

/** A photo viewer: arrows, swipe, keyboard and a filmstrip. Used for testimonials and pictures. */
export default function Photos({ params }: AppProps) {
  const set = typeof params?.set === "string" && SETS[params.set] ? params.set : "testimonials";
  const pictures = SETS[set];
  const startIndex = typeof params?.index === "number" ? params.index : 0;

  const [index, setIndex] = useState(Math.min(Math.max(startIndex, 0), pictures.length - 1));
  const direction = useRef(1);
  const stage = useRef<HTMLDivElement>(null);
  const swipe = useRef<number | null>(null);

  // Opened again for a different photo: jump to it.
  useEffect(() => {
    setIndex(Math.min(Math.max(startIndex, 0), pictures.length - 1));
  }, [set, startIndex, pictures.length]);

  const go = (to: number) => {
    const next = (to + pictures.length) % pictures.length;
    direction.current = to > index ? 1 : -1;
    setIndex(next);
  };

  // Slide the new photo in from the side it came from.
  useEffect(() => {
    const el = stage.current?.querySelector("[data-photo]");
    if (!el) return;
    gsap.fromTo(
      el,
      { x: direction.current * 60, opacity: 0 },
      { x: 0, opacity: 1, duration: 0.35, ease: "power3.out", clearProps: "transform,opacity" },
    );
  }, [index]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") go(index + 1);
    if (e.key === "ArrowLeft") go(index - 1);
  };

  const current = pictures[index];
  const arrow =
    "absolute top-1/2 z-10 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-black/35 text-white backdrop-blur-md outline-none transition-colors hover:bg-black/55 focus-visible:ring-2 focus-visible:ring-sun";

  return (
    <div tabIndex={0} onKeyDown={onKeyDown} className="flex h-full min-h-[360px] flex-col bg-black/25 outline-none">
      <div
        ref={stage}
        className="relative min-h-0 flex-1 touch-pan-y overflow-hidden"
        onPointerDown={(e) => (swipe.current = e.clientX)}
        onPointerUp={(e) => {
          if (swipe.current === null) return;
          const dx = e.clientX - swipe.current;
          swipe.current = null;
          if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1));
        }}
      >
        <div data-photo className="absolute inset-0 grid place-items-center p-3 @xl:p-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={current.src}
            alt={current.title}
            draggable={false}
            className="max-h-full max-w-full rounded-lg object-contain shadow-2xl ring-1 ring-white/10"
          />
        </div>

        {pictures.length > 1 && (
          <>
            <button type="button" aria-label="Previous photo" onClick={() => go(index - 1)} className={`${arrow} left-3`}>
              <PiCaretLeftBold className="size-5" />
            </button>
            <button type="button" aria-label="Next photo" onClick={() => go(index + 1)} className={`${arrow} right-3`}>
              <PiCaretRightBold className="size-5" />
            </button>
          </>
        )}

        <span className="absolute right-4 top-3 rounded-full bg-black/45 px-2.5 py-1 text-xs tabular-nums backdrop-blur-md">
          {index + 1} / {pictures.length}
        </span>
      </div>

      <div className="shrink-0 border-t border-white/[0.07] px-4 py-3">
        <p className="text-sm font-semibold">{current.title}</p>
        {current.caption && <p className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-fog/65">{current.caption}</p>}
      </div>

      {pictures.length > 1 && (
        <div className="scroll-thin flex shrink-0 gap-2 overflow-x-auto border-t border-white/[0.07] p-2.5">
          {pictures.map((p, i) => (
            <button
              key={p.src}
              type="button"
              aria-label={`Show ${p.title}`}
              aria-current={i === index}
              onClick={() => go(i)}
              className={`h-14 w-20 shrink-0 overflow-hidden rounded-md outline-none ring-offset-2 ring-offset-[#0c1b21] focus-visible:ring-2 focus-visible:ring-sun ${
                i === index ? "ring-2 ring-sun" : "opacity-60 hover:opacity-100"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.src} alt="" loading="lazy" draggable={false} className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
