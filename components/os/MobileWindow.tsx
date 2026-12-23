"use client";

import { useRef, type ReactNode } from "react";
import {
  PiCaretDownBold,
  PiCornersInBold,
  PiCornersOutBold,
  PiXBold,
} from "react-icons/pi";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { getApp, TASKBAR_H } from "@/lib/app-meta";
import { useOS, type WinState } from "@/lib/os-store";

/**
 * On phones an app opens as a bottom sheet (shadcn Sheet) that sits ABOVE the
 * taskbar and fills a little over half the screen (the Writing app opens taller, about 93%). The taskbar stays usable:
 * the sheet is non-modal, so there is no dimmed overlay and taps pass through.
 * It keeps the window controls: swipe down or tap the arrow to minimize,
 * expand to fill the screen, close.
 */
/** Apps that read better taller than the usual 60% sheet. Writing is long reading, so it opens to about 93% of the page. */
const TALL_APPS: string[] = ["writing"];
const TALL_VH = 93;

export default function MobileWindow({
  win,
  active,
  children,
}: {
  win: WinState;
  /** Only the focused window is shown, like switching apps on a phone. */
  active: boolean;
  children: ReactNode;
}) {
  const app = getApp(win.id);
  const { closeApp, minimizeApp, toggleMax } = useOS();
  const startY = useRef<number | null>(null);
  const Icon = app.icon;

  return (
    <Sheet
      open={active && !win.minimized}
      modal={false}
      disablePointerDismissal
      onOpenChange={(open) => !open && minimizeApp(win.id)}
    >
      <SheetContent
        side="bottom"
        initialFocus={false}
        // Position and height are inline on purpose: newer shadcn Sheets style the bottom side with
        // data-attribute classes (h-auto, bottom-0) that beat normal classes, which made each app
        // as tall as its own content. Inline styles win over every version.
        style={{
          top: "auto",
          bottom: TASKBAR_H,
          height: win.maximized
            ? `calc(100dvh - ${TASKBAR_H + 8}px)`
            : TALL_APPS.includes(win.id)
              ? `calc(${TALL_VH}dvh - ${TASKBAR_H}px)`
              : "60dvh",
          maxHeight: "none",
        }}
        className="gap-0 border-0 bg-transparent p-0 shadow-none transition-[height] duration-300 [&>button]:hidden"
      >
        <SheetTitle className="sr-only">{app.title}</SheetTitle>
        <SheetDescription className="sr-only">{app.file}</SheetDescription>

        <div className="mica mica-strong flex h-full flex-col overflow-hidden rounded-t-2xl">
          {/* grab area + controls */}
          <div
            className="shrink-0 touch-none border-b border-white/[0.07]"
            onPointerDown={(e) => (startY.current = e.clientY)}
            onPointerUp={(e) => {
              if (startY.current !== null && e.clientY - startY.current > 70)
                minimizeApp(win.id);
              startY.current = null;
            }}
          >
            <span
              aria-hidden
              className="mx-auto mt-2 block h-1 w-10 rounded-full bg-white/30"
            />
            <div className="flex h-11 items-center pl-3">
              <span
                className="tile mr-2.5 grid size-6 place-items-center rounded-[7px]"
                style={{ background: app.tile, color: app.fg }}
              >
                <Icon className="size-4" />
              </span>
              <span className="truncate text-sm font-medium">{app.title}</span>

              <div className="ml-auto flex">
                <button
                  type="button"
                  aria-label="Minimize"
                  onClick={() => minimizeApp(win.id)}
                  className="grid size-11 place-items-center active:bg-white/10"
                >
                  <PiCaretDownBold className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label={win.maximized ? "Restore" : "Expand"}
                  onClick={() => toggleMax(win.id)}
                  className="grid size-11 place-items-center active:bg-white/10"
                >
                  {win.maximized ? (
                    <PiCornersInBold className="size-4" />
                  ) : (
                    <PiCornersOutBold className="size-4" />
                  )}
                </button>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => closeApp(win.id)}
                  className="grid size-11 place-items-center active:bg-[#c42b1c]"
                >
                  <PiXBold className="size-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="scroll-thin @container min-h-0 flex-1 select-text overflow-auto bg-[rgb(6_18_24/0.28)]">
            {children}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
