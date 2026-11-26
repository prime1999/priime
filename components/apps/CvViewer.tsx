"use client";

import { PiArrowSquareOutBold, PiFilePdfDuotone } from "react-icons/pi";
import { site } from "@/data/site";
import { useMediaQuery } from "@/lib/hooks";
import { btn, DownloadCv } from "./ui";

/** A small PDF reader. Phones can't embed PDFs, so they get a download card instead. */
export default function CvViewer() {
  const touch = useMediaQuery("(pointer: coarse)");

  return (
    <div className="flex h-full min-h-[320px] flex-col">
      <div className="flex h-12 shrink-0 items-center gap-2 border-b border-white/[0.07] px-3">
        <PiFilePdfDuotone className="size-5 text-[#ff8f8f]" />
        <span className="truncate text-sm">{site.cv.downloadName}</span>
        <div className="ml-auto flex gap-2">
          <a href={site.cv.file} target="_blank" rel="noopener noreferrer" className={`${btn.ghost} !px-3 !py-1.5 max-sm:hidden`}>
            <PiArrowSquareOutBold className="size-4" /> Open in tab
          </a>
          <DownloadCv className={`${btn.primary} !px-3 !py-1.5`} label="Download" />
        </div>
      </div>

      {touch ? (
        <div className="grid flex-1 place-items-center p-6 text-center">
          <div>
            <PiFilePdfDuotone className="mx-auto size-14 text-[#ff8f8f]" />
            <p className="mt-3 text-sm text-fog/70">Phones can't preview PDFs here.</p>
            <div className="mt-4 flex justify-center">
              <DownloadCv />
            </div>
          </div>
        </div>
      ) : (
        <iframe title="CV" src={`${site.cv.file}#view=FitH`} className="min-h-0 w-full flex-1 bg-white" />
      )}
    </div>
  );
}
