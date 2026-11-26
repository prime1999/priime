"use client";

import { PiDownloadSimpleBold } from "react-icons/pi";
import { site } from "@/data/site";
import { useNow } from "@/lib/hooks";
import { useOS } from "@/lib/os-store";

const dlProps = { href: site.cv.file, download: site.cv.downloadName };

export function Widgets() {
  const { openApp } = useOS();
  const now = useNow(1000);

  const time = now?.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) ?? "";
  const date = now?.toLocaleDateString([], { weekday: "long", day: "numeric", month: "long" }) ?? "";

  return (
    <aside
      aria-label="Widgets"
      className="absolute right-5 top-5 hidden w-[300px] flex-col gap-3 lg:flex"
    >
      {/* clock */}
      <section data-desk-widget className="mica rounded-xl px-5 py-4">
        <p className="font-display text-5xl font-semibold leading-none tracking-tight tabular-nums">
          {time}
        </p>
        <p className="mt-2 text-sm text-fog/70">{date}</p>
      </section>

      {/* sticky note */}
      <section data-desk-widget>
        <div
          className="paper relative rounded-sm px-5 pb-5 pt-6 text-[#3a2f17] shadow-[0_14px_28px_-12px_rgb(0_0_0/0.7)]"
          style={{ transform: "rotate(-1.6deg)" }}
        >
          <span className="absolute -top-2 left-1/2 h-4 w-16 -translate-x-1/2 rotate-2 bg-white/45 shadow-sm" />
          <p className="whitespace-pre-line font-hand text-[19px] leading-[28px]">{site.note}</p>
        </div>
      </section>

      {/* availability */}
      <section data-desk-widget className="mica rounded-xl p-4">
        <div className="flex items-center gap-2.5">
          <span
            className={`status-dot size-2.5 rounded-full ${site.availability.open ? "bg-[#7ddf8b]" : "bg-fog/40"}`}
          />
          <p className="text-sm font-semibold">{site.availability.label}</p>
        </div>
        <p className="mt-1.5 text-[13px] leading-snug text-fog/65">{site.availability.note}</p>
        <div className="mt-3.5 flex gap-2">
          <a
            {...dlProps}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-sun px-3 py-2 text-[13px] font-semibold text-[#1a1300] outline-none transition-[filter] hover:brightness-110 focus-visible:ring-2 focus-visible:ring-fog"
          >
            <PiDownloadSimpleBold className="size-4" /> Download CV
          </a>
          <button
            type="button"
            onClick={() => openApp("contact")}
            className="rounded-lg border border-white/15 px-3.5 py-2 text-[13px] font-medium outline-none transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-sun"
          >
            Contact
          </button>
        </div>
      </section>

      {/* now */}
      <section
        data-desk-widget
        className="mica hidden rounded-xl p-4 [@media(min-height:840px)]:block"
      >
        <p className="mb-2 text-sm font-semibold">Right now</p>
        <dl className="space-y-1.5 text-[13px]">
          {site.now.map((item) => (
            <div key={item.label} className="grid grid-cols-[4.5rem_1fr] gap-2">
              <dt className="text-fog/50">{item.label}</dt>
              <dd className="text-fog/90">{item.value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </aside>
  );
}

/** Small-screen replacement for the widget column. */
export function MobileStatus() {
  const { openApp } = useOS();

  return (
    <section className="mica absolute inset-x-3 bottom-3 rounded-xl p-3.5 lg:hidden">
      <div className="flex items-center gap-2.5">
        <span className="status-dot size-2.5 rounded-full bg-[#7ddf8b]" />
        <p className="text-sm font-semibold">{site.availability.label}</p>
        <div className="ml-auto flex gap-2">
          <a
            {...dlProps}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sun px-3 py-1.5 text-[13px] font-semibold text-[#1a1300]"
          >
            <PiDownloadSimpleBold className="size-4" /> CV
          </a>
          <button
            type="button"
            onClick={() => openApp("contact")}
            className="rounded-lg border border-white/15 px-3 py-1.5 text-[13px] font-medium"
          >
            Contact
          </button>
        </div>
      </div>
    </section>
  );
}
