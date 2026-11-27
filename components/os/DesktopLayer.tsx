"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { PiFolderDuotone } from "react-icons/pi";
import { site, type DesktopItem } from "@/data/site";
import { toggleFullscreen } from "@/lib/fullscreen";
import { getApp } from "@/lib/app-meta";
import { CLEAR_PROPS, useIsoLayoutEffect, useTapToOpen } from "@/lib/hooks";
import { useOS } from "@/lib/os-store";
import { useSettings } from "@/lib/settings";
import { MobileStatus, Widgets } from "./Widgets";

const itemKey = (item: DesktopItem) => `${item.app}:${item.label ?? ""}`;

function DesktopIcon({
  item,
  selected,
  onSelect,
  onOpen,
}: {
  item: DesktopItem;
  selected: boolean;
  onSelect: () => void;
  onOpen: () => void;
}) {
  const app = getApp(item.app);
  const Icon = item.folder ? PiFolderDuotone : app.icon;
  const tile = item.folder
    ? { bg: "#e9a92c", fg: "#2b1d00" }
    : { bg: app.tile, fg: app.fg };
  const tap = useTapToOpen();

  return (
    <button
      type="button"
      data-desk-icon
      onClick={() => (tap ? onOpen() : onSelect())}
      onDoubleClick={onOpen}
      onKeyDown={(e) => e.key === "Enter" && onOpen()}
      onPointerDown={(e) => e.stopPropagation()}
      className={`flex w-full flex-col items-center gap-1 rounded-md p-1.5 text-center outline-none transition-colors md:w-[78px] ${
        selected ? "bg-white/15 ring-1 ring-white/25" : "hover:bg-white/[0.08]"
      } focus-visible:ring-2 focus-visible:ring-sun`}
    >
      <span
        className="tile grid size-10 place-items-center rounded-[11px]"
        style={{ background: tile.bg, color: tile.fg }}
      >
        <Icon className="size-6" />
      </span>
      <span className="text-[12px] font-medium leading-tight text-white [text-shadow:0_1px_3px_rgb(0_0_0/0.9)]">
        {item.label ?? app.title}
      </span>
    </button>
  );
}

export default function DesktopLayer() {
  const { openApp, lock, restart } = useOS();
  const { settings } = useSettings();
  const root = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<string | null>(null);

  // The one entrance of the desktop: icons and widgets settle in as the lock screen lifts.
  useIsoLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from("[data-desk-icon]", {
        opacity: 0,
        y: 10,
        duration: 0.45,
        stagger: 0.05,
        delay: 0.4,
        ease: "power3.out",
        clearProps: CLEAR_PROPS,
      });
      gsap.from("[data-desk-widget]", {
        opacity: 0,
        x: 28,
        duration: 0.6,
        stagger: 0.08,
        delay: 0.5,
        ease: "power3.out",
        clearProps: CLEAR_PROPS,
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <ContextMenu>
      <ContextMenuTrigger
        render={
          <div
          ref={root}
          onPointerDown={() => setSelected(null)}
          className="absolute inset-x-0 top-0 bottom-[52px] z-10"
          />
        }
      >
          <nav
            aria-label="Desktop"
            className="grid h-full grid-cols-4 content-start gap-y-2 overflow-y-auto p-2 pt-12 md:flex md:flex-col md:flex-wrap md:content-start md:gap-0.5 md:overflow-visible md:pt-2"
          >
            {site.desktopItems.map((item) => (
              <DesktopIcon
                key={itemKey(item)}
                item={item}
                selected={selected === itemKey(item)}
                onSelect={() => setSelected(itemKey(item))}
                onOpen={() => openApp(item.app, item.params)}
              />
            ))}
          </nav>

          {settings.widgets && <Widgets />}
          <MobileStatus />
      </ContextMenuTrigger>

      <ContextMenuContent className="w-56 border-white/15 bg-[#0c1b21]/70 text-fog backdrop-blur-2xl">
        <ContextMenuItem onClick={() => openApp("terminal")}>
          Open Terminal
        </ContextMenuItem>
        <ContextMenuItem onClick={() => openApp("settings")}>
          Personalize
        </ContextMenuItem>
        <ContextMenuItem onClick={() => void toggleFullscreen()}>
          Full screen
        </ContextMenuItem>
        <ContextMenuItem
          onClick={() => {
            const a = document.createElement("a");
            a.href = site.cv.file;
            a.download = site.cv.downloadName;
            a.click();
          }}
        >
          Download CV
        </ContextMenuItem>
        <ContextMenuSeparator className="bg-white/10" />
        <ContextMenuItem onClick={lock}>Lock</ContextMenuItem>
        <ContextMenuItem onClick={restart}>Restart</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
