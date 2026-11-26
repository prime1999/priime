"use client";

import { site } from "@/data/site";
import { DownloadCv } from "./ui";

/** A work history, newest first. The line on the left is a real sequence in time. */
export default function Experience() {
  return (
    <div className="p-5 @xl:p-8">
      <header className="mb-7 flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-3xl font-semibold tracking-tight">Work history</h1>
        <DownloadCv label="Full CV" />
      </header>

      <ol className="relative space-y-8 border-l border-dashed border-white/20 pl-6 @xl:pl-8">
        {site.experience.map((job) => (
          <li key={`${job.company}-${job.period}`} className="relative">
            <span
              aria-hidden
              className="absolute -left-[31px] top-1.5 size-3 rounded-full border-2 border-[#0e1f26] bg-sun @xl:-left-[39px]"
            />
            <p className="text-sm text-fog/55">{job.period}</p>
            <h2 className="mt-0.5 text-lg font-semibold leading-snug">{job.role}</h2>
            <p className="text-[15px] text-fog/80">
              {job.company}
              <span className="text-fog/45">, {job.place}</span>
            </p>
            <ul className="mt-2.5 max-w-[62ch] list-disc space-y-1.5 pl-5 text-[14.5px] leading-relaxed text-fog/80 marker:text-fog/35">
              {job.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>

      {site.education.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 font-display text-xl font-semibold">Education</h2>
          <ul className="space-y-2">
            {site.education.map((e) => (
              <li key={e.school} className="text-[15px]">
                <span className="font-semibold">{e.degree}</span>
                <span className="text-fog/75">, {e.school}</span>
                <span className="block text-sm text-fog/50">{e.period}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
