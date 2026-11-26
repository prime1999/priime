"use client";

import { PiArrowUpRightBold } from "react-icons/pi";
import { site, type Lab } from "@/data/site";
import { btn } from "./ui";

const STATUS: Record<Lab["status"], string> = {
  Running: "bg-[#7ddf8b]/20 text-[#9cf0a8]",
  Paused: "bg-sun/20 text-sun",
  Graduated: "bg-[#4fc4c0]/20 text-[#7fe0dc]",
  Failed: "bg-persimmon/20 text-[#ff9c82]",
};

/** Experiments, each with what was tried and what was learned. Failed ones are welcome. */
export default function Labs() {
  return (
    <div className="p-5 @xl:p-8">
      <h1 className="font-display text-3xl font-semibold tracking-tight">Labs</h1>
      <p className="mt-1.5 max-w-[60ch] text-[15px] text-fog/70">Experiments and prototypes. Some become projects, some fail, all of them teach me something.</p>

      <div className="mt-6 space-y-5">
        {site.labs.map((lab) => (
          <article key={lab.id} className="rounded-xl border border-white/10 bg-white/[0.04] p-5">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-display text-xl font-semibold">{lab.title}</h2>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS[lab.status]}`}>{lab.status}</span>
              <span className="text-xs text-fog/50">Started {lab.started}</span>
            </div>
            <p className="mt-2 text-[15px] leading-relaxed text-fog/80">{lab.summary}</p>

            <div className="mt-4 grid gap-5 @2xl:grid-cols-2">
              <div>
                <h3 className="mb-1.5 text-sm font-semibold">What I tried</h3>
                <ul className="list-disc space-y-1 pl-5 text-[14px] leading-relaxed text-fog/75 marker:text-fog/35">
                  {lab.tried.map((t) => <li key={t}>{t}</li>)}
                </ul>
              </div>
              <div>
                <h3 className="mb-1.5 text-sm font-semibold">What I learned</h3>
                <ul className="list-disc space-y-1 pl-5 text-[14px] leading-relaxed text-fog/75 marker:text-fog/35">
                  {lab.learned.map((t) => <li key={t}>{t}</li>)}
                </ul>
              </div>
            </div>

            {lab.links.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {lab.links.map((l) => (
                  <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className={btn.ghost}>
                    {l.label} <PiArrowUpRightBold className="size-3.5" />
                  </a>
                ))}
              </div>
            )}
          </article>
        ))}
        {site.labs.length === 0 && <p className="text-sm text-fog/50">No experiments yet.</p>}
      </div>
    </div>
  );
}
