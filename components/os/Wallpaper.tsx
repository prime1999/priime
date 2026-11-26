"use client";

import { site } from "@/data/site";
import { useSettings } from "@/lib/settings";

export default function Wallpaper() {
  const { settings } = useSettings();

  return (
    <div aria-hidden className="absolute inset-0 bg-ink">
      <div
        className="absolute inset-0 bg-cover bg-no-repeat"
        style={{ backgroundImage: `url(${site.wallpaper})`, backgroundPosition: site.wallpaperFocus }}
      />
      <div className="absolute inset-0 bg-ink" style={{ opacity: settings.dim / 100 }} />
      {/* soft edge shading so icons and the taskbar stay readable */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_55%_35%,transparent_55%,rgb(4_12_16/0.5)_100%)]" />
    </div>
  );
}
