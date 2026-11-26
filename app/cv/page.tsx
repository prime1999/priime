import type { Metadata } from "next";
import { site } from "@/data/site";
import PrintButton from "./print-button";

export const metadata: Metadata = { title: `${site.name}: CV` };

/**
 * A printable CV built from data/site.ts, so it never drifts from the site.
 * Open /cv, press "Print or save as PDF" and save the result as
 * public/cv/priime-cv.pdf to update the downloadable CV.
 */
export default function CvPage() {
  return (
    <div className="min-h-screen bg-neutral-200 px-4 py-8 text-neutral-900 print:bg-white print:p-0">
      <div className="mx-auto mb-4 flex max-w-[820px] items-center justify-between print:hidden">
        <a href="/" className="text-sm text-neutral-600 underline">Back to desktop</a>
        <PrintButton />
      </div>

      <main className="mx-auto max-w-[820px] bg-white px-12 py-12 shadow-xl print:max-w-none print:px-0 print:py-0 print:shadow-none">
        <header className="flex items-center justify-between gap-6 border-b-4 border-[#f2b632] pb-6">
          <div>
            <h1 className="font-display text-5xl font-bold tracking-tight">{site.name}</h1>
            <p className="mt-2 text-lg text-neutral-700">{site.tagline}</p>
            <p className="mt-3 text-sm text-neutral-600">
              {site.fullName}, {site.location}
              <br />
              {site.email}, {site.phone}
            </p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={site.avatar} alt="" className="size-28 shrink-0 rounded-full object-cover" />
        </header>

        <section className="mt-7">
          <h2 className="mb-2 font-display text-xl font-bold">Summary</h2>
          {site.about.paragraphs.map((p) => (
            <p key={p} className="mb-2 text-[14px] leading-relaxed text-neutral-800">{p}</p>
          ))}
        </section>

        <section className="mt-6">
          <h2 className="mb-3 font-display text-xl font-bold">Experience</h2>
          {site.experience.map((job) => (
            <div key={`${job.company}-${job.period}`} className="mb-4 break-inside-avoid">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-[15px] font-semibold">{job.role}, {job.company}</h3>
                <span className="shrink-0 text-sm text-neutral-600">{job.period}</span>
              </div>
              <p className="text-sm text-neutral-600">{job.place}</p>
              <ul className="mt-1 list-disc space-y-0.5 pl-5 text-[14px] text-neutral-800">
                {job.bullets.map((b) => <li key={b}>{b}</li>)}
              </ul>
            </div>
          ))}
        </section>

        <section className="mt-6 break-inside-avoid">
          <h2 className="mb-3 font-display text-xl font-bold">Selected projects</h2>
          {site.projects.map((p) => (
            <p key={p.id} className="mb-1.5 text-[14px] text-neutral-800">
              <span className="font-semibold">{p.name}</span> ({p.year}). {p.summary}{" "}
              <span className="text-neutral-500">{p.stack.join(", ")}</span>
            </p>
          ))}
        </section>

        <section className="mt-6 break-inside-avoid">
          <h2 className="mb-3 font-display text-xl font-bold">Skills</h2>
          {site.skills.map((g) => (
            <p key={g.group} className="mb-1 text-[14px] text-neutral-800">
              <span className="font-semibold">{g.group}:</span> {g.items.map((s) => s.name).join(", ")}
            </p>
          ))}
        </section>

        {site.education.length > 0 && (
          <section className="mt-6 break-inside-avoid">
            <h2 className="mb-3 font-display text-xl font-bold">Education</h2>
            {site.education.map((e) => (
              <p key={e.school} className="text-[14px] text-neutral-800">
                <span className="font-semibold">{e.degree}</span>, {e.school}
                <span className="text-neutral-500"> ({e.period})</span>
              </p>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}
