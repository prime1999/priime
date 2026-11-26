import { PiDownloadSimpleBold } from "react-icons/pi";
import { site } from "@/data/site";

/** Every app component receives the params it was opened with (or none). */
export interface AppProps {
  params?: Record<string, unknown>;
}

export const btn = {
  primary:
    "inline-flex items-center justify-center gap-2 rounded-lg bg-sun px-4 py-2 text-sm font-semibold text-[#1a1300] outline-none transition-[filter] hover:brightness-110 focus-visible:ring-2 focus-visible:ring-fog",
  ghost:
    "inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 px-4 py-2 text-sm font-medium outline-none transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-sun",
};

export function DownloadCv({ className = btn.primary, label = "Download CV" }: { className?: string; label?: string }) {
  return (
    <a href={site.cv.file} download={site.cv.downloadName} className={className}>
      <PiDownloadSimpleBold className="size-4" />
      {label}
    </a>
  );
}
