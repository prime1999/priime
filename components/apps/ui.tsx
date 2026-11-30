import { PiDownloadSimpleBold } from "react-icons/pi";
import { site } from "@/data/site";

/** Every app component receives the params it was opened with (or none). */
export interface AppProps {
  params?: Record<string, unknown>;
}

export const btn = {
  primary:
    "btn-3d inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold",
  ghost:
    "btn-3d btn-3d--glass inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium",
};

export function DownloadCv({ className = btn.primary, label = "Download CV" }: { className?: string; label?: string }) {
  return (
    <a href={site.cv.file} download={site.cv.downloadName} className={className}>
      <PiDownloadSimpleBold className="size-4" />
      {label}
    </a>
  );
}
