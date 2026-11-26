"use client";

import { useRef, useState } from "react";
import { APPS } from "@/lib/app-meta";
import { useIsoLayoutEffect, useMediaQuery } from "@/lib/hooks";
import { useOS } from "@/lib/os-store";
import { APP_COMPONENTS } from "@/components/apps/registry";
import MobileWindow from "./MobileWindow";
import Window from "./Window";

/** Everything above the taskbar. Windows live (and maximize) inside it. */
export default function WindowLayer() {
  const { wins, activeId } = useOS();
  const isMobile = useMediaQuery("(max-width: 767px)");
  const ref = useRef<HTMLDivElement>(null);
  const [bounds, setBounds] = useState({ w: 0, h: 0 });

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setBounds({ w: el.clientWidth, h: el.clientHeight });
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="pointer-events-none absolute inset-x-0 top-0 bottom-[52px] z-20">
      {bounds.w > 0 &&
        APPS.map((app) => {
          const win = wins[app.id];
          if (!win.open) return null;
          const Content = APP_COMPONENTS[app.id];

          // Phones: a bottom sheet above the taskbar instead of a floating window.
          if (isMobile) {
            return (
              <MobileWindow key={app.id} win={win} active={activeId === app.id}>
                <Content params={win.params} />
              </MobileWindow>
            );
          }

          return (
            <Window key={app.id} win={win} bounds={bounds}>
              <Content params={win.params} />
            </Window>
          );
        })}
    </div>
  );
}
