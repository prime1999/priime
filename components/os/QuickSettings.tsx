"use client";

import Portal from "./Portal";
import { PiArrowClockwiseBold, PiCheckBold, PiGearSixBold, PiLockKeyBold } from "react-icons/pi";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { site } from "@/data/site";
import { useFullscreen } from "@/lib/fullscreen";
import { usePanel } from "@/lib/hooks";
import { useOS } from "@/lib/os-store";
import { useSettings } from "@/lib/settings";

export default function QuickSettings() {
  const { panel, closePanel, openApp, lock, restart } = useOS();
  const { settings, update } = useSettings();
  const { ref, mounted } = usePanel(panel === "quick");
  const fs = useFullscreen();

  if (!mounted) return null;

  return (
    <Portal>
      <div className="fixed inset-0 z-[55]" onPointerDown={closePanel} />
      <div className="pointer-events-none fixed bottom-[60px] right-2 z-[60] w-[min(340px,calc(100vw-16px))]">
        <div ref={ref} role="dialog" aria-label="Quick settings" className="mica mica-strong pointer-events-auto rounded-xl p-4">
          <p className="mb-2 text-sm font-semibold">Accent colour</p>
          <div className="flex gap-2.5">
            {site.accents.map((accent) => (
              <button
                key={accent.id}
                type="button"
                aria-label={accent.name}
                aria-pressed={settings.accent === accent.id}
                onClick={() => update({ accent: accent.id })}
                className="grid size-8 place-items-center rounded-full outline-none ring-offset-2 ring-offset-[#0e1f26] focus-visible:ring-2 focus-visible:ring-fog"
                style={{ background: accent.value }}
              >
                {settings.accent === accent.id && <PiCheckBold className="size-4 text-black/70" />}
              </button>
            ))}
          </div>

          <div className="mt-5 flex items-center justify-between">
            <label htmlFor="qs-dim" className="text-sm font-semibold">Wallpaper dimming</label>
            <span className="text-xs tabular-nums text-fog/55">{settings.dim}%</span>
          </div>
          <Slider
            id="qs-dim"
            className="mt-3"
            min={0}
            max={60}
            step={1}
            value={[settings.dim]}
            onValueChange={(v) => update({ dim: v[0] })}
          />

          <div className="mt-5 flex items-center justify-between">
            <label htmlFor="qs-widgets" className="text-sm font-semibold">Desktop widgets</label>
            <Switch id="qs-widgets" checked={settings.widgets} onCheckedChange={(checked) => update({ widgets: checked })} />
          </div>

          {fs.supported && (
            <div className="mt-5 flex items-center justify-between">
              <label htmlFor="qs-fullscreen" className="text-sm font-semibold">Full screen</label>
              <Switch id="qs-fullscreen" checked={fs.active} onCheckedChange={fs.toggle} />
            </div>
          )}

          <div className="mt-5 flex gap-2 border-t border-white/10 pt-4 text-[13px]">
            <button type="button" onClick={() => openApp("settings")} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-white/[0.07] py-2 hover:bg-white/12">
              <PiGearSixBold className="size-4" /> Settings
            </button>
            <button type="button" onClick={lock} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-white/[0.07] py-2 hover:bg-white/12">
              <PiLockKeyBold className="size-4" /> Lock
            </button>
            <button type="button" onClick={restart} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-white/[0.07] py-2 hover:bg-white/12">
              <PiArrowClockwiseBold className="size-4" /> Restart
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
}
