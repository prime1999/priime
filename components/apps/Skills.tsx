"use client";

import { useMemo, useState } from "react";
import { PiCaretDownBold, PiCaretRightBold } from "react-icons/pi";
import { site, type Skill } from "@/data/site";

type Tab = "processes" | "startup";
type SortKey = "name" | "years";

const IMPACT: Record<string, string> = {
  Low: "text-fog/60",
  Medium: "text-sun",
  High: "text-persimmon",
};

/** Styled after Task Manager: skills are "processes". Click Years (or Name) to sort. */
export default function Skills() {
  const [tab, setTab] = useState<Tab>("processes");
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({
    key: "years",
    dir: -1,
  });
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const groups = useMemo(
    () =>
      site.skills.map((g) => ({
        ...g,
        items: [...g.items].sort((a: Skill, b: Skill) => {
          const by =
            sort.key === "name"
              ? a.name.localeCompare(b.name)
              : a[sort.key] - b[sort.key];
          return by * sort.dir || a.name.localeCompare(b.name);
        }),
      })),
    [sort],
  );

  const total = site.skills.reduce((n, g) => n + g.items.length, 0);

  const header = (key: SortKey, label: string, className = "") => (
    <button
      type="button"
      onClick={() =>
        setSort((s) => ({
          key,
          dir: s.key === key ? (s.dir === 1 ? -1 : 1) : key === "name" ? 1 : -1,
        }))
      }
      className={`flex items-center gap-1 text-left outline-none hover:text-fog focus-visible:text-sun ${className}`}
    >
      {label}
      {sort.key === key && (
        <span aria-hidden className="text-[10px]">
          {sort.dir === 1 ? "▲" : "▼"}
        </span>
      )}
    </button>
  );

  return (
    <div className="flex h-full min-h-[380px] flex-col">
      <div
        className="flex shrink-0 items-end gap-1 border-b border-white/[0.07] px-3 pt-2"
        role="tablist"
      >
        {(
          [
            ["processes", "Skills"],
            ["startup", "Startup apps"],
          ] as [Tab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`-mb-px rounded-t-md border-b-2 px-4 py-2 text-sm outline-none transition-colors focus-visible:bg-white/10 ${
              tab === id
                ? "border-sun font-medium text-fog"
                : "border-transparent text-fog/55 hover:text-fog"
            }`}
          >
            {label}
          </button>
        ))}
        <span className="mb-2 ml-auto text-xs text-fog/45">
          {tab === "processes"
            ? `${total} running`
            : `${site.learning.length} learning`}
        </span>
      </div>

      {tab === "processes" ? (
        <div
          className="scroll-thin min-h-0 flex-1 overflow-auto"
          role="table"
          aria-label="Skills"
        >
          <div
            role="row"
            className="sticky top-0 z-10 grid grid-cols-[1fr_5rem] gap-2 border-b border-white/[0.07] bg-[#0a1a20]/70 px-4 py-2 text-xs text-fog/50 backdrop-blur-md @xl:grid-cols-[1fr_8rem_6rem]"
          >
            {header("name", "Name")}
            <span className="hidden @xl:block">Group</span>
            {header("years", "Years", "justify-end")}
          </div>

          {groups.map((group) => {
            const isCollapsed = collapsed[group.group];
            return (
              <div key={group.group} role="rowgroup">
                <button
                  type="button"
                  onClick={() =>
                    setCollapsed((c) => ({
                      ...c,
                      [group.group]: !c[group.group],
                    }))
                  }
                  aria-expanded={!isCollapsed}
                  className="flex w-full items-center gap-2 border-b border-white/[0.05] bg-white/[0.03] px-4 py-2 text-sm font-medium outline-none hover:bg-white/[0.06] focus-visible:bg-white/10"
                >
                  {isCollapsed ? (
                    <PiCaretRightBold className="size-3.5" />
                  ) : (
                    <PiCaretDownBold className="size-3.5" />
                  )}
                  {group.group}
                  <span className="text-xs font-normal text-fog/45">
                    ({group.items.length})
                  </span>
                </button>

                {!isCollapsed &&
                  group.items.map((skill) => (
                    <div
                      key={skill.name}
                      role="row"
                      className="grid grid-cols-[1fr_5rem] items-center gap-2 border-b border-white/[0.04] px-4 py-2 text-sm @xl:grid-cols-[1fr_8rem_6rem]"
                    >
                      <span className="truncate pl-5">{skill.name}</span>
                      <span className="hidden text-fog/55 @xl:block">
                        {group.group}
                      </span>
                      <span className="text-right tabular-nums text-fog/70">
                        {skill.years} {skill.years === 1 ? "yr" : "yrs"}
                      </span>
                    </div>
                  ))}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="scroll-thin min-h-0 flex-1 overflow-auto p-4">
          <p className="mb-3 text-sm text-fog/60">
            What I&apos;m learning right now. Impact is how much of my week it
            takes.
          </p>
          <div
            role="table"
            className="divide-y divide-white/[0.06] rounded-lg border border-white/10 bg-white/[0.03]"
          >
            {site.learning.map((item) => (
              <div
                key={item.name}
                role="row"
                className="grid grid-cols-[1fr_6rem_6rem] items-center gap-2 px-4 py-2.5 text-sm"
              >
                <span className="font-medium">{item.name}</span>
                <span className="text-fog/60">Enabled</span>
                <span className={IMPACT[item.impact]}>{item.impact}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
