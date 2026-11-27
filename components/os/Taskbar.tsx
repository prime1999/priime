"use client";

import { useRef } from "react";
import gsap from "gsap";
import {
  PiBatteryFullBold,
  PiBrowsersBold,
  PiCornersInBold,
  PiCornersOutBold,
  PiMagnifyingGlassBold,
  PiSpeakerHighBold,
  PiWifiHighBold,
} from "react-icons/pi";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { site } from "@/data/site";
import { getApp, type AppId } from "@/lib/app-meta";
import { useFullscreen } from "@/lib/fullscreen";
import { CLEAR_PROPS, useIsoLayoutEffect, useNow } from "@/lib/hooks";
import { useOS } from "@/lib/os-store";
import MiniPlayer from "./MiniPlayer";

const TIP = "border border-white/15 bg-[#0c1b21]/70 text-fog backdrop-blur-xl";
const BTN =
  "relative grid size-10 place-items-center rounded-md outline-none transition-colors focus-visible:ring-2 focus-visible:ring-sun";

/** Edge-to-edge taskbar: widget chip, centred Start / search / apps, tray and clock. */
export default function Taskbar() {
  const {
    wins,
    activeId,
    openApp,
    focusApp,
    minimizeApp,
    toggleDesktop,
    panel,
    togglePanel,
    openSearch,
  } = useOS();
  const now = useNow(1000);
  const fs = useFullscreen();
  const root = useRef<HTMLElement>(null);

  useIsoLayoutEffect(() => {
    gsap.from(root.current, {
      y: 60,
      duration: 0.6,
      delay: 0.45,
      ease: "power3.out",
      clearProps: CLEAR_PROPS,
    });
  }, []);

  // Pinned apps first, then any other open app.
  const apps: AppId[] = [
    ...site.taskbarApps,
    ...(Object.keys(wins) as AppId[]).filter(
      (id) => wins[id].open && !site.taskbarApps.includes(id),
    ),
  ];

  const onAppClick = (id: AppId) => {
    const win = wins[id];
    if (!win.open || win.minimized) return openApp(id);
    if (activeId === id) return minimizeApp(id);
    focusApp(id);
  };

  const time =
    now?.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) ?? "";
  const date =
    now?.toLocaleDateString([], {
      day: "numeric",
      month: "numeric",
      year: "numeric",
    }) ?? "";

  return (
    <nav
      ref={root}
      aria-label="Taskbar"
      className="mica-bar absolute inset-x-0 bottom-0 z-40 flex h-[52px] items-center pl-2 pr-0"
    >
      {/* widget chip, far left like the Windows widgets button */}
      <button
        type="button"
        onClick={() => openApp("contact")}
        className="hidden items-center gap-2.5 rounded-md px-3 py-2 text-[13px] text-fog/85 outline-none transition-colors hover:bg-white/[0.07] focus-visible:ring-2 focus-visible:ring-sun xl:flex"
      >
        <span
          className={`status-dot size-2.5 rounded-full ${site.availability.open ? "bg-[#7ddf8b]" : "bg-fog/40"}`}
        />
        {site.availability.label}
      </button>

      {/* centre group */}
      <div className="flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto md:absolute md:left-1/2 md:flex-none md:-translate-x-1/2 md:gap-1 md:overflow-visible [&::-webkit-scrollbar]:hidden">
        <Tooltip>
          <TooltipTrigger
            render={
              <button
              type="button"
              aria-label="Start"
              aria-expanded={panel === "start"}
              onClick={() => togglePanel("start")}
              className={`${BTN} shrink-0 ${panel === "start" ? "bg-white/[0.09]" : "hover:bg-white/[0.07]"}`}
              />
            }
          >
              <span className="grid size-[26px] place-items-center rounded-md bg-sun font-nevera text-base font-extrabold leading-none text-white">
                P
              </span>
          </TooltipTrigger>
          <TooltipContent side="top" className={TIP}>
            Start
          </TooltipContent>
        </Tooltip>

        {/* search pill */}
        <button
          type="button"
          onClick={() => openSearch()}
          aria-label="Search"
          className="hidden h-10 items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.07] pl-3.5 pr-5 text-[13.5px] text-fog/70 outline-none transition-colors hover:bg-white/[0.11] focus-visible:ring-2 focus-visible:ring-sun md:flex md:w-48 lg:w-80"
        >
          <PiMagnifyingGlassBold className="size-[18px]" />
          Search
        </button>
        <button
          type="button"
          onClick={() => openSearch()}
          aria-label="Search"
          className={`${BTN} hover:bg-white/[0.07] md:hidden`}
        >
          <PiMagnifyingGlassBold className="size-5" />
        </button>

        {/* show desktop (Windows' "Task view" slot) */}
        <Tooltip>
          <TooltipTrigger
            render={
              <button
              type="button"
              aria-label="Show desktop"
              onClick={toggleDesktop}
              className={`${BTN} text-fog/90 hover:bg-white/[0.07] max-sm:hidden`}
              />
            }
          >
              <PiBrowsersBold className="size-5" />
          </TooltipTrigger>
          <TooltipContent side="top" className={TIP}>
            Show desktop
          </TooltipContent>
        </Tooltip>

        {apps.map((id) => {
          const app = getApp(id);
          const win = wins[id];
          const Icon = app.icon;
          const focused = activeId === id;

          return (
            <Tooltip key={id}>
              <TooltipTrigger
                render={
                  <button
                  type="button"
                  data-taskbar-app={id}
                  aria-label={app.title}
                  onClick={() => onAppClick(id)}
                  className={`${BTN} shrink-0 ${focused ? "bg-white/[0.09]" : "hover:bg-white/[0.07]"} ${
                    !site.taskbarApps.includes(id) ||
                    site.taskbarApps.indexOf(id) >= 4
                      ? "max-sm:hidden"
                      : site.taskbarApps.indexOf(id) >= 3
                        ? "max-[420px]:hidden"
                        : ""
                  }`}
                  />
                }
              >
                  <span
                    className="tile grid size-[28px] place-items-center rounded-[7px]"
                    style={{ background: app.tile, color: app.fg }}
                  >
                    <Icon className="size-[18px]" />
                  </span>
                  {/* running indicator: a short pill, longer and in the accent colour when focused */}
                  <span
                    className={`absolute bottom-[2px] h-[3px] rounded-full transition-all ${
                      win.open
                        ? focused
                          ? "w-4 bg-sun"
                          : "w-1.5 bg-fog/55"
                        : "w-0"
                    }`}
                  />
              </TooltipTrigger>
              <TooltipContent side="top" className={TIP}>
                {app.title}
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>

      {/* tray */}
      <div className="ml-auto flex items-center">
        <MiniPlayer />
        {fs.supported && (
          <Tooltip>
            <TooltipTrigger
              render={
                <button
                type="button"
                aria-label={fs.active ? "Exit full screen" : "Full screen"}
                onClick={fs.toggle}
                className={`${BTN} hidden text-fog/90 hover:bg-white/[0.07] sm:grid`}
                />
              }
            >
                {fs.active ? (
                  <PiCornersInBold className="size-[18px]" />
                ) : (
                  <PiCornersOutBold className="size-[18px]" />
                )}
            </TooltipTrigger>
            <TooltipContent side="top" className={TIP}>
              {fs.active ? "Exit full screen (Esc)" : "Full screen"}
            </TooltipContent>
          </Tooltip>
        )}

        <button
          type="button"
          aria-label="Quick settings"
          aria-expanded={panel === "quick"}
          onClick={() => togglePanel("quick")}
          className={`flex h-10 items-center gap-3 rounded-md px-3 text-fog/90 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-sun ${
            panel === "quick" ? "bg-white/[0.09]" : "hover:bg-white/[0.07]"
          }`}
        >
          <PiWifiHighBold className="size-[17px]" />
          <PiSpeakerHighBold className="hidden size-[17px] sm:block" />
          <PiBatteryFullBold className="hidden size-[17px] sm:block" />
        </button>

        <button
          type="button"
          aria-label="Date and time"
          aria-expanded={panel === "calendar"}
          onClick={() => togglePanel("calendar")}
          className={`flex h-10 flex-col items-end justify-center rounded-md px-3 text-right leading-tight tabular-nums outline-none transition-colors focus-visible:ring-2 focus-visible:ring-sun ${
            panel === "calendar" ? "bg-white/[0.09]" : "hover:bg-white/[0.07]"
          }`}
        >
          <span className="text-[12.5px]">{time}</span>
          <span className="hidden text-[12.5px] sm:block">{date}</span>
        </button>

        <button
          type="button"
          aria-label="Show desktop"
          title="Show desktop"
          onClick={toggleDesktop}
          className="ml-1 w-3.5 self-stretch border-l border-white/[0.12] outline-none transition-colors hover:bg-white/20 focus-visible:bg-white/25"
        />
      </div>
    </nav>
  );
}
