"use client";

import { useEffect, useState } from "react";
import { PiArrowLeftBold, PiArrowRightBold, PiArrowUpRightBold, PiCaretRightBold, PiFileCodeDuotone } from "react-icons/pi";
import { site, type Project } from "@/data/site";
import { btn, type AppProps } from "./ui";

type Filter = "All" | Project["status"];
const FILTERS: Filter[] = ["All", "Live", "In progress", "Archived"];

const STATUS_DOT: Record<Project["status"], string> = {
  Live: "bg-[#7ddf8b]",
  "In progress": "bg-sun",
  Archived: "bg-fog/40",
};

/** Styled after File Explorer's "Details" view, with a preview pane. */
export default function Projects({ params }: AppProps) {
  const requested = typeof params?.projectId === "string" ? params.projectId : undefined;
  const [filter, setFilter] = useState<Filter>("All");
  const [selectedId, setSelectedId] = useState<string>(requested ?? site.projects[0]?.id ?? "");

  // Opening a specific project from search jumps straight to it.
  useEffect(() => {
    if (requested) {
      setFilter("All");
      setSelectedId(requested);
    }
  }, [requested]);

  const visible = site.projects.filter((p) => filter === "All" || p.status === filter);
  const selected = site.projects.find((p) => p.id === selectedId) ?? visible[0];
  const count = (f: Filter) => (f === "All" ? site.projects.length : site.projects.filter((p) => p.status === f).length);

  return (
    <div className="flex h-full min-h-[420px] flex-col">
      {/* toolbar */}
      <div className="flex h-11 shrink-0 items-center gap-3 border-b border-white/[0.07] px-3 text-sm">
        <PiArrowLeftBold className="size-4 text-fog/30" />
        <PiArrowRightBold className="size-4 text-fog/30" />
        <nav aria-label="Path" className="flex min-w-0 items-center gap-1.5 truncate text-fog/70">
          <span>This PC</span>
          <PiCaretRightBold className="size-3 shrink-0 text-fog/35" />
          <span>{site.name}</span>
          <PiCaretRightBold className="size-3 shrink-0 text-fog/35" />
          <span className="text-fog">projects</span>
        </nav>
        <span className="ml-auto shrink-0 text-xs text-fog/45">{visible.length} items</span>
      </div>

      <div className="flex min-h-0 flex-1">
        {/* folders */}
        <ul className="hidden w-44 shrink-0 space-y-0.5 border-r border-white/[0.07] p-2 text-sm @2xl:block">
          {FILTERS.map((f) => (
            <li key={f}>
              <button
                type="button"
                onClick={() => setFilter(f)}
                aria-pressed={filter === f}
                className={`flex w-full items-center justify-between rounded-md px-3 py-1.5 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-sun ${
                  filter === f ? "bg-white/12 font-medium" : "text-fog/70 hover:bg-white/[0.07]"
                }`}
              >
                {f === "All" ? "All projects" : f}
                <span className="text-xs text-fog/45">{count(f)}</span>
              </button>
            </li>
          ))}
        </ul>

        <div className="flex min-w-0 flex-1 flex-col">
          {/* list */}
          <div role="listbox" aria-label="Projects" className="scroll-thin min-h-0 flex-1 overflow-auto">
            <div className="sticky top-0 z-10 grid grid-cols-[1fr_5rem] border-b border-white/[0.07] bg-[#0a1a20]/70 backdrop-blur-md px-4 py-2 text-xs text-fog/50 @xl:grid-cols-[1fr_6rem_6rem_4rem]">
              <span>Name</span>
              <span className="hidden @xl:block">Status</span>
              <span className="hidden @xl:block">Type</span>
              <span className="text-right @xl:text-left">Year</span>
            </div>

            {visible.map((p) => (
              <button
                key={p.id}
                type="button"
                role="option"
                aria-selected={selected?.id === p.id}
                onClick={() => setSelectedId(p.id)}
                className={`grid w-full grid-cols-[1fr_5rem] items-center border-b border-white/[0.04] px-4 py-2.5 text-left text-sm outline-none transition-colors focus-visible:bg-white/10 @xl:grid-cols-[1fr_6rem_6rem_4rem] ${
                  selected?.id === p.id ? "bg-sun/15" : "hover:bg-white/[0.06]"
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <PiFileCodeDuotone className="size-5 shrink-0" style={{ color: p.color }} />
                  <span className="truncate font-medium">{p.name}</span>
                </span>
                <span className="hidden items-center gap-2 text-fog/70 @xl:flex">
                  <span className={`size-2 rounded-full ${STATUS_DOT[p.status]}`} />
                  {p.status}
                </span>
                <span className="hidden text-fog/70 @xl:block">{p.type}</span>
                <span className="text-right text-fog/70 @xl:text-left">{p.year}</span>
              </button>
            ))}

            {visible.length === 0 && (
              <p className="p-6 text-center text-sm text-fog/55">No projects with this status.</p>
            )}
          </div>

          {/* preview pane */}
          {selected && (
            <section aria-label="Preview" className="scroll-thin max-h-[52%] shrink-0 overflow-auto border-t border-white/10 bg-black/15 p-4 @xl:p-5">
              <div className="flex gap-4">
                <div
                  className="hidden size-20 shrink-0 place-items-center rounded-xl font-display text-4xl font-bold text-black/70 @lg:grid"
                  style={{
                    background: `repeating-linear-gradient(135deg, ${selected.color} 0 12px, color-mix(in oklab, ${selected.color} 82%, black) 12px 24px)`,
                  }}
                  aria-hidden
                >
                  {selected.name[0]}
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-xl font-semibold tracking-tight">{selected.name}</h2>
                  <p className="mt-0.5 text-sm text-fog/60">
                    {selected.type}, {selected.year}, {selected.status}
                  </p>
                  <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-fog/85">{selected.details}</p>

                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {selected.stack.map((s) => (
                      <li key={s} className="rounded-md bg-white/10 px-2 py-0.5 text-xs">{s}</li>
                    ))}
                  </ul>

                  {selected.links.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {selected.links.map((l, i) => (
                        <a
                          key={l.label}
                          href={l.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={i === 0 ? btn.primary : btn.ghost}
                        >
                          {l.label}
                          <PiArrowUpRightBold className="size-3.5" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
