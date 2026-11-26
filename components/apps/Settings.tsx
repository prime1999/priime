"use client";

import { useState, type ReactNode } from "react";
import { PiCheckBold } from "react-icons/pi";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { site } from "@/data/site";
import { useOS } from "@/lib/os-store";
import { useSettings } from "@/lib/settings";
import { btn } from "./ui";

type Section = "personalization" | "desktop" | "accessibility" | "about";
const SECTIONS: { id: Section; label: string }[] = [
  { id: "personalization", label: "Personalization" },
  { id: "desktop", label: "Desktop" },
  { id: "accessibility", label: "Accessibility" },
  { id: "about", label: "About this site" },
];

function Row({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-lg border border-white/10 bg-white/[0.04] px-4 py-3.5">
      <div className="min-w-0">
        <p className="text-sm font-medium">{title}</p>
        {hint && <p className="mt-0.5 text-xs text-fog/55">{hint}</p>}
      </div>
      {children}
    </div>
  );
}

/** Styled after Windows Settings: a sidebar, then rows of controls. */
export default function Settings() {
  const { settings, update, reset } = useSettings();
  const { lock, restart } = useOS();
  const [section, setSection] = useState<Section>("personalization");

  return (
    <div className="grid min-h-full @2xl:grid-cols-[13rem_1fr]">
      <nav aria-label="Settings sections" className="flex gap-1 overflow-x-auto border-b border-white/[0.07] p-2 @2xl:block @2xl:space-y-0.5 @2xl:border-b-0 @2xl:border-r @2xl:p-3">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setSection(s.id)}
            aria-current={section === s.id}
            className={`relative w-full shrink-0 whitespace-nowrap rounded-md px-3 py-2 text-left text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-sun @2xl:whitespace-normal ${
              section === s.id ? "bg-white/12 font-medium" : "text-fog/70 hover:bg-white/[0.07]"
            }`}
          >
            {section === s.id && <span aria-hidden className="absolute left-0 top-2 hidden h-5 w-[3px] rounded-full bg-sun @2xl:block" />}
            {s.label}
          </button>
        ))}
      </nav>

      <div className="space-y-3 p-5 @xl:p-6">
        <h1 className="mb-1 font-display text-2xl font-semibold tracking-tight">
          {SECTIONS.find((s) => s.id === section)?.label}
        </h1>

        {section === "personalization" && (
          <>
            <Row title="Accent colour" hint="Used for buttons, highlights and the taskbar.">
              <div className="flex gap-2.5">
                {site.accents.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    aria-label={a.name}
                    aria-pressed={settings.accent === a.id}
                    onClick={() => update({ accent: a.id })}
                    className="grid size-8 place-items-center rounded-full outline-none ring-offset-2 ring-offset-[#0e1f26] focus-visible:ring-2 focus-visible:ring-fog"
                    style={{ background: a.value }}
                  >
                    {settings.accent === a.id && <PiCheckBold className="size-4 text-black/70" />}
                  </button>
                ))}
              </div>
            </Row>
            <Row title="Wallpaper dimming" hint="Darken the wallpaper if icons are hard to read.">
              <div className="flex w-56 items-center gap-3">
                <Slider min={0} max={60} step={1} value={[settings.dim]} onValueChange={(v) => update({ dim: v[0] })} aria-label="Wallpaper dimming" />
                <span className="w-9 text-right text-xs tabular-nums text-fog/60">{settings.dim}%</span>
              </div>
            </Row>
          </>
        )}

        {section === "desktop" && (
          <Row title="Desktop widgets" hint="The clock, sticky note and status cards on the right.">
            <Switch checked={settings.widgets} onCheckedChange={(v) => update({ widgets: v })} aria-label="Desktop widgets" />
          </Row>
        )}

        {section === "accessibility" && (
          <Row title="Reduce motion" hint="Turns off window and menu animations.">
            <Switch checked={settings.reduceMotion} onCheckedChange={(v) => update({ reduceMotion: v })} aria-label="Reduce motion" />
          </Row>
        )}

        {section === "about" && (
          <>
            <Row title={`${site.name}'s desktop`} hint="A portfolio dressed as an operating system. Nothing here is installed on your device.">
              <span className="text-xs text-fog/50">Version 1.0</span>
            </Row>
            <Row title="Built with" hint="Next.js, Tailwind CSS, shadcn/ui, GSAP and react-icons." >
              <span />
            </Row>
            <div className="flex flex-wrap gap-2 pt-2">
              <button type="button" onClick={lock} className={btn.ghost}>Lock screen</button>
              <button type="button" onClick={restart} className={btn.ghost}>Restart</button>
              <button type="button" onClick={reset} className={btn.ghost}>Reset settings</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
