"use client";

import { useEffect } from "react";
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

export default function Desktop() {
  return (
    <SettingsProvider>
      <OSProvider>
        <PlayerProvider>
          <TooltipProvider delayDuration={250}>
            <Shell />
          </TooltipProvider>
        </PlayerProvider>
      </OSProvider>
    </SettingsProvider>
  );
}

function Shell() {
  const { phase, openSearch, closePanel, panel, togglePanel } = useOS();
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
        </>
      )}

      {showLock && <LockScreen />}
      {phase === "boot" && <BootScreen />}
      {(phase === "sleep" || phase === "off") && <OffScreen mode={phase} />}

      <FullscreenExit />
    </div>
  );
}
