"use client";

import { useEffect, useRef } from "react";
import type { AppId } from "@/lib/app-meta";
import { TooltipProvider } from "@/components/ui/tooltip";
import { OSProvider, useOS } from "@/lib/os-store";
import { SettingsProvider } from "@/lib/settings";
import { PlayerProvider } from "@/lib/player";
import Wallpaper from "./Wallpaper";
import BootScreen from "./BootScreen";
import LockScreen from "./LockScreen";
import DesktopLayer from "./DesktopLayer";
import WindowLayer from "./WindowLayer";
import Taskbar from "./Taskbar";
import StartMenu from "./StartMenu";
import SearchPanel from "./SearchPanel";
import QuickSettings from "./QuickSettings";
import FullscreenExit from "./FullscreenExit";
import CalendarPanel from "./CalendarPanel";
import OffScreen from "./OffScreen";
import Assistant from "./Assistant";
import { isFullscreenSupported, toggleFullscreen } from "@/lib/fullscreen";
import type { Post } from "@/lib/writing";
import ArticleSheet from "./ArticleSheet";

/**
 * `openApp` + `skipIntro` power shareable links such as /webinar: the visitor lands on the
 * desktop (no boot, lock or password) with that app already open. `article` does the same for
 * /read/post-name: the article slides up in a sheet over the desktop.
 */
export default function Desktop({
  openApp,
  skipIntro = false,
  article,
}: { openApp?: AppId; skipIntro?: boolean; article?: Post } = {}) {
  return (
    <SettingsProvider>
      <OSProvider initialPhase={skipIntro ? "desktop" : "boot"}>
        <PlayerProvider>
          <TooltipProvider delay={250}>
            <Shell openOnArrival={openApp} article={article} />
          </TooltipProvider>
        </PlayerProvider>
      </OSProvider>
    </SettingsProvider>
  );
}

function Shell({ openOnArrival, article }: { openOnArrival?: AppId; article?: Post }) {
  const { phase, openSearch, closePanel, panel, togglePanel, openApp } = useOS();
  const arrived = useRef(false);

  useEffect(() => {
    if (!openOnArrival || arrived.current || phase !== "desktop") return;
    arrived.current = true;
    openApp(openOnArrival);
  }, [openOnArrival, phase, openApp]);
  const showDesktop = phase === "desktop" || phase === "unlocking";
  const showLock = phase === "lock" || phase === "unlocking";

  // Global shortcuts: Ctrl/Cmd + K or "/" opens search, Escape closes panels.
  useEffect(() => {
    if (phase !== "desktop") return;

    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        !!target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);

      if (event.key === "F11" && isFullscreenSupported()) {
        event.preventDefault();
        void toggleFullscreen();
      } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "j") {
        event.preventDefault();
        togglePanel("assistant");
      } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        openSearch();
      } else if (event.key === "/" && !typing) {
        event.preventDefault();
        openSearch();
      } else if (event.key === "Escape" && panel) {
        closePanel();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, panel, openSearch, closePanel, togglePanel]);

  return (
    <div className="fixed inset-0 select-none overflow-hidden bg-ink text-fog">
      <Wallpaper />

      {showDesktop && (
        <>
          <DesktopLayer />
          <WindowLayer />
          <Taskbar />
          <StartMenu />
          <SearchPanel />
          <QuickSettings />
          <CalendarPanel />
          <Assistant />
          {article && phase === "desktop" && <ArticleSheet post={article} />}
        </>
      )}

      {showLock && <LockScreen />}
      {phase === "boot" && <BootScreen />}
      {(phase === "sleep" || phase === "off") && <OffScreen mode={phase} />}

      <FullscreenExit />
    </div>
  );
}
