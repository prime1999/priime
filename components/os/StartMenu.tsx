"use client";

import Portal from "./Portal";
import { useState } from "react";
import {
  PiArrowClockwiseBold,
  PiLockKeyBold,
  PiMagnifyingGlassBold,
  PiMoonBold,
  PiPowerBold,
} from "react-icons/pi";
import { site } from "@/data/site";
import { APPS, getApp, type AppId } from "@/lib/app-meta";
import { usePanel } from "@/lib/hooks";
import { useOS } from "@/lib/os-store";

export default function StartMenu() {
  const {
    panel,
    closePanel,
    openApp,
    openSearch,
    lock,
    sleep,
    shutdown,
    restart,
  } = useOS();
  const open = panel === "start";
  const { ref, mounted } = usePanel(open);
  const [power, setPower] = useState(false);

  if (!mounted) return null;

  const firstProject = site.projects[0];
  const recommended: {
    icon: AppId;
    title: string;
    hint: string;
    run: () => void;
  }[] = [
    {
      icon: "cv",
      title: "priime-cv.pdf",
      hint: "Curriculum vitae",
      run: () => openApp("cv"),
    },
    ...(firstProject
      ? [
          {
            icon: "projects" as AppId,
            title: firstProject.name,
            hint: firstProject.summary,
            run: () => openApp("projects", { projectId: firstProject.id }),
          },
        ]
      : []),
    {
      icon: "notes",
      title: "readme.txt",
      hint: "Start here",
      run: () => openApp("notes"),
    },
  ];

  return (
    <Portal>
      <div className="fixed inset-0 z-[55]" onPointerDown={closePanel} />
      <div className="pointer-events-none fixed inset-x-0 bottom-[60px] z-[60] flex justify-center px-2">
        <div
          ref={ref}
          role="dialog"
          aria-label="Start"
          className="mica mica-strong pointer-events-auto flex max-h-[calc(100dvh-76px)] w-[min(640px,100%)] flex-col rounded-xl"
        >
          <div className="scroll-thin min-h-0 flex-1 overflow-auto p-5 pb-4">
            <button
              type="button"
              onClick={() => openSearch()}
              className="flex h-10 w-full items-center gap-2.5 rounded-full border border-white/12 bg-white/[0.06] px-4 text-sm text-fog/55 outline-none transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-sun"
            >
              <PiMagnifyingGlassBold className="size-4" />
              Search apps, projects and skills
            </button>

            <h2 className="mb-2 mt-5 text-sm font-semibold">Pinned</h2>
            <div className="grid grid-cols-3 gap-1 sm:grid-cols-5">
              {APPS.map((app) => {
                const Icon = app.icon;
                return (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => openApp(app.id)}
                    className="flex flex-col items-center gap-1.5 rounded-lg p-2.5 text-center outline-none transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-sun"
                  >
                    <span
                      className="tile grid size-11 place-items-center rounded-xl"
                      style={{ background: app.tile, color: app.fg }}
                    >
                      <Icon className="size-6" />
                    </span>
                    <span className="text-[12.5px]">{app.title}</span>
                  </button>
                );
              })}
            </div>

            <h2 className="mb-1 mt-5 text-sm font-semibold">Recommended</h2>
            <ul className="grid gap-x-3 sm:grid-cols-2">
              {recommended.map((item) => {
                const app = getApp(item.icon);
                const Icon = app.icon;
                return (
                  <li key={item.title}>
                    <button
                      type="button"
                      onClick={item.run}
                      className="flex w-full items-center gap-3 rounded-lg p-2 text-left outline-none transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-sun"
                    >
                      <span
                        className="tile grid size-9 shrink-0 place-items-center rounded-lg"
                        style={{ background: app.tile, color: app.fg }}
                      >
                        <Icon className="size-5" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[13px] font-medium">
                          {item.title}
                        </span>
                        <span className="block truncate text-xs text-fog/55">
                          {item.hint}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="relative flex items-center justify-between rounded-b-xl border-t border-white/10 bg-black/15 px-5 py-3">
            <button
              type="button"
              onClick={() => openApp("about")}
              className="flex items-center gap-3 rounded-lg p-1 pr-3 outline-none transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-sun"
            >
              <img
                src={site.avatar}
                alt=""
                className="size-8 rounded-full object-cover"
              />
              <span className="text-[13px] font-medium font-nevera tracking-widest">
                {site.name}
              </span>
            </button>

            <div className="relative">
              <button
                type="button"
                aria-label="Power"
                aria-expanded={power}
                onClick={() => setPower((v) => !v)}
                className="grid size-9 place-items-center rounded-lg outline-none transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-sun"
              >
                <PiPowerBold className="size-[18px]" />
              </button>
              {power && (
                <div className="absolute bottom-11 right-0 w-44 rounded-lg border border-white/15 bg-[#0c1b21]/80 p-1 backdrop-blur-xl text-[13px] shadow-xl">
                  <button
                    type="button"
                    onClick={lock}
                    className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left hover:bg-white/10"
                  >
                    <PiLockKeyBold className="size-4" /> Lock
                  </button>
                  <button
                    type="button"
                    onClick={sleep}
                    className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left hover:bg-white/10"
                  >
                    <PiMoonBold className="size-4" /> Sleep
                  </button>
                  <button
                    type="button"
                    onClick={restart}
                    className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left hover:bg-white/10"
                  >
                    <PiArrowClockwiseBold className="size-4" /> Restart
                  </button>
                  <button
                    type="button"
                    onClick={shutdown}
                    className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left hover:bg-white/10"
                  >
                    <PiPowerBold className="size-4" /> Shut down
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Portal>
  );
}
