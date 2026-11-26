"use client";

import { useRef, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import gsap from "gsap";
import { PiCopySimpleBold, PiMinusBold, PiSquareBold, PiXBold } from "react-icons/pi";
import { getApp } from "@/lib/app-meta";
import { CLEAR_PROPS, useIsoLayoutEffect, useMediaQuery } from "@/lib/hooks";
import { useOS, type Rect, type WinState } from "@/lib/os-store";

const MIN_W = 340;
const MIN_H = 240;

const HANDLES: { dir: string; className: string }[] = [
  { dir: "n", className: "inset-x-3 top-0 h-1.5 cursor-ns-resize" },
  { dir: "s", className: "inset-x-3 bottom-0 h-1.5 cursor-ns-resize" },
  { dir: "e", className: "inset-y-3 right-0 w-1.5 cursor-ew-resize" },
  { dir: "w", className: "inset-y-3 left-0 w-1.5 cursor-ew-resize" },
  { dir: "ne", className: "right-0 top-0 size-3 cursor-nesw-resize" },
  { dir: "nw", className: "left-0 top-0 size-3 cursor-nwse-resize" },
  { dir: "se", className: "bottom-0 right-0 size-3 cursor-nwse-resize" },
  { dir: "sw", className: "bottom-0 left-0 size-3 cursor-nesw-resize" },
];

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/** How far the window must travel to reach its taskbar button. */
function toTaskbar(el: HTMLElement, id: string) {
  const button = document.querySelector<HTMLElement>(`[data-taskbar-app="${id}"]`);
  const box = el.getBoundingClientRect();
  if (!button) return { dx: 0, dy: window.innerHeight - box.top };
  const target = button.getBoundingClientRect();
  return {
    dx: target.left + target.width / 2 - (box.left + box.width / 2),
    dy: target.top + target.height / 2 - (box.top + box.height / 2),
  };
}

interface Props {
  win: WinState;
  /** Size of the area windows live in (everything above the taskbar). */
  bounds: { w: number; h: number };
  children: ReactNode;
}

export default function Window({ win, bounds, children }: Props) {
  const app = getApp(win.id);
  const { activeId, focusApp, closeApp, minimizeApp, toggleMax, setRect } = useOS();
  const isMobile = useMediaQuery("(max-width: 767px)");
  const ref = useRef<HTMLDivElement>(null);

  const focused = activeId === win.id;
  const full = win.maximized || isMobile;
  const rect: Rect = full ? { x: 0, y: 0, w: bounds.w, h: bounds.h } : win;

  /* ── open: scale in once, when the window first mounts ── */
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    gsap.from(el, {
      opacity: 0,
      scale: 0.94,
      y: 18,
      duration: 0.35,
      ease: "power3.out",
      clearProps: CLEAR_PROPS,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── minimize and restore: fly to / from the taskbar button ── */
  const wasMinimized = useRef(win.minimized);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || wasMinimized.current === win.minimized) return;
    wasMinimized.current = win.minimized;
    const { dx, dy } = toTaskbar(el, win.id);

    if (win.minimized) {
      gsap.to(el, {
        x: dx,
        y: dy,
        scale: 0.3,
        opacity: 0,
        duration: 0.28,
        ease: "power2.in",
        onComplete: () => {
          gsap.set(el, { visibility: "hidden" });
        },
      });
    } else {
      gsap.set(el, { visibility: "visible" });
      gsap.fromTo(
        el,
        { x: dx, y: dy, scale: 0.3, opacity: 0 },
        { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.35, ease: "power3.out", clearProps: CLEAR_PROPS },
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [win.minimized]);

  /* ── maximize and restore: animate the frame between the two sizes ── */
  const wasFull = useRef(full);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || wasFull.current === full) return;
    wasFull.current = full;

    const big = { left: 0, top: 0, width: bounds.w, height: bounds.h };
    const normal = { left: win.x, top: win.y, width: win.w, height: win.h };
    gsap.fromTo(el, full ? normal : big, { ...(full ? big : normal), duration: 0.3, ease: "power3.inOut" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [full]);

  const close = () => {
    const el = ref.current;
    if (!el) return closeApp(win.id);
    gsap.to(el, {
      opacity: 0,
      scale: 0.95,
      y: 10,
      duration: 0.18,
      ease: "power2.in",
      onComplete: () => closeApp(win.id),
    });
  };

  /* ── drag by the title bar ── */
  const startDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("button")) return;
    focusApp(win.id);
    const el = ref.current;
    if (!el || full || event.button !== 0) return;

    const handle = event.currentTarget;
    handle.setPointerCapture(event.pointerId);
    const startX = event.clientX;
    const startY = event.clientY;
    let nx = win.x;
    let ny = win.y;

    const move = (e: PointerEvent) => {
      nx = clamp(win.x + e.clientX - startX, 120 - win.w, bounds.w - 120);
      ny = clamp(win.y + e.clientY - startY, 0, bounds.h - 40);
      el.style.left = `${nx}px`;
      el.style.top = `${ny}px`;
    };

    const up = (e: PointerEvent) => {
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", up);

      // Snap: top edge maximizes, side edges fill half the screen.
      if (e.clientY <= 4) return toggleMax(win.id);
      if (e.clientX <= 4) return setRect(win.id, { x: 0, y: 0, w: Math.round(bounds.w / 2), h: bounds.h });
      if (e.clientX >= window.innerWidth - 4) {
        const half = Math.round(bounds.w / 2);
        return setRect(win.id, { x: bounds.w - half, y: 0, w: half, h: bounds.h });
      }
      setRect(win.id, { x: nx, y: ny, w: win.w, h: win.h });
    };

    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", up);
  };

  /* ── resize from any edge or corner ── */
  const startResize = (dir: string) => (event: ReactPointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    event.stopPropagation();
    focusApp(win.id);

    const handle = event.currentTarget;
    handle.setPointerCapture(event.pointerId);
    const startX = event.clientX;
    const startY = event.clientY;
    const start = { x: win.x, y: win.y, w: win.w, h: win.h };
    let next: Rect = start;

    const move = (e: PointerEvent) => {
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      let { x, y, w, h } = start;

      if (dir.includes("e")) w = Math.max(MIN_W, start.w + dx);
      if (dir.includes("s")) h = Math.max(MIN_H, start.h + dy);
      if (dir.includes("w")) {
        w = Math.max(MIN_W, start.w - dx);
        x = start.x + (start.w - w);
      }
      if (dir.includes("n")) {
        h = Math.max(MIN_H, start.h - dy);
        y = Math.max(0, start.y + (start.h - h));
        h = start.y + start.h - y;
      }

      next = { x, y, w, h };
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.style.width = `${w}px`;
      el.style.height = `${h}px`;
    };

    const up = () => {
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", up);
      setRect(win.id, next);
    };

    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", up);
  };

  const Icon = app.icon;

  return (
    <div
      ref={ref}
      data-window={win.id}
      data-focused={focused}
      onPointerDown={() => !focused && focusApp(win.id)}
      className={`mica pointer-events-auto absolute flex flex-col overflow-hidden ${
        full ? "rounded-none border-0" : "rounded-lg"
      }`}
      style={{
        left: rect.x,
        top: rect.y,
        width: rect.w,
        height: rect.h,
        zIndex: win.z,
        pointerEvents: win.minimized ? "none" : "auto",
      }}
    >
      {/* title bar */}
      <div
        onPointerDown={startDrag}
        onDoubleClick={() => !isMobile && toggleMax(win.id)}
        onContextMenu={(e) => e.preventDefault()}
        className={`flex h-10 shrink-0 touch-none items-center border-b border-white/[0.07] pl-3 ${
          focused ? "bg-white/[0.07]" : "bg-transparent"
        }`}
      >
        <span
          className="tile mr-2.5 grid size-[22px] shrink-0 place-items-center rounded-[6px]"
          style={{ background: app.tile, color: app.fg }}
        >
          <Icon className="size-3.5" />
        </span>
        <span className={`truncate text-[13px] font-medium ${focused ? "text-fog" : "text-fog/60"}`}>
          {app.title}
        </span>
        <span className="ml-2 hidden truncate text-xs text-fog/40 sm:inline">{app.file}</span>

        <div className="ml-auto flex h-full">
          <button
            type="button"
            aria-label="Minimize"
            onClick={() => minimizeApp(win.id)}
            className="grid w-11 place-items-center text-fog/80 transition-colors hover:bg-white/10"
          >
            <PiMinusBold className="size-3.5" />
          </button>
          {!isMobile && (
            <button
              type="button"
              aria-label={win.maximized ? "Restore" : "Maximize"}
              onClick={() => toggleMax(win.id)}
              className="grid w-11 place-items-center text-fog/80 transition-colors hover:bg-white/10"
            >
              {win.maximized ? <PiCopySimpleBold className="size-3.5" /> : <PiSquareBold className="size-3" />}
            </button>
          )}
          <button
            type="button"
            aria-label="Close"
            onClick={close}
            className="grid w-11 place-items-center text-fog/80 transition-colors hover:bg-[#c42b1c] hover:text-white"
          >
            <PiXBold className="size-3.5" />
          </button>
        </div>
      </div>

      {/* content: a container, so apps can adapt to the window's width */}
      <div className="scroll-thin @container relative min-h-0 flex-1 select-text overflow-auto bg-[rgb(6_18_24/0.28)]">
        {children}
      </div>

      {!full &&
        HANDLES.map((h) => (
          <div
            key={h.dir}
            onPointerDown={startResize(h.dir)}
            className={`absolute z-10 touch-none ${h.className}`}
          />
        ))}
    </div>
  );
}
