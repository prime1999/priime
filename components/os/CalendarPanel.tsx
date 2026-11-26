"use client";

import { useState } from "react";
import { PiGearSixBold } from "react-icons/pi";
import { Calendar } from "@/components/ui/calendar";
import { usePanel, useNow } from "@/lib/hooks";
import { useOS } from "@/lib/os-store";
import Portal from "./Portal";

/** Clicking the clock opens this: the time, the date and a month calendar, in glass. */
export default function CalendarPanel() {
  const { panel, closePanel, openApp } = useOS();
  const { ref, mounted } = usePanel(panel === "calendar");
  const now = useNow(1000);
  const [selected, setSelected] = useState<Date | undefined>(undefined);

  if (!mounted) return null;

  const time = now?.toLocaleTimeString([], { hour: "numeric", minute: "2-digit", second: "2-digit" }) ?? "";
  const date = now?.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" }) ?? "";

  return (
    <Portal>
      <div className="fixed inset-0 z-[55]" onPointerDown={closePanel} />
      <div className="pointer-events-none fixed bottom-[60px] right-2 z-[60] w-[min(360px,calc(100vw-16px))]">
        <div ref={ref} role="dialog" aria-label="Calendar" className="mica mica-strong pointer-events-auto overflow-hidden rounded-xl">
          <div className="border-b border-white/10 px-5 pb-4 pt-5">
            <p className="font-display text-4xl font-semibold leading-none tracking-tight tabular-nums">{time}</p>
            <p className="mt-2 text-sm text-fog/70">{date}</p>
          </div>

          <div className="flex justify-center p-2">
            <Calendar
              mode="single"
              selected={selected}
              onSelect={setSelected}
              defaultMonth={now ?? undefined}
              showOutsideDays
              className="bg-transparent text-fog"
            />
          </div>

          <div className="flex items-center justify-between border-t border-white/10 px-4 py-2.5 text-[13px]">
            <button
              type="button"
              onClick={() => setSelected(new Date())}
              className="rounded-md px-3 py-1.5 outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-sun"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => openApp("settings")}
              className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-fog/70 outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-sun"
            >
              <PiGearSixBold className="size-4" /> Settings
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
}
