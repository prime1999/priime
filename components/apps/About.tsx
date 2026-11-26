"use client";

import { useState } from "react";
import { PiCheckBold, PiCopyBold } from "react-icons/pi";
import { site } from "@/data/site";
import { useOS } from "@/lib/os-store";
import { btn, DownloadCv } from "./ui";

/** Styled after Windows' "About" page: a name, then device specifications. */
export default function About() {
  const { openApp } = useOS();
  const [copied, setCopied] = useState(false);

  const copySpecs = async () => {
    const text = site.about.specs.map((s) => `${s.label}: ${s.value}`).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked: nothing to do */
    }
  };

  return (
    <div className="space-y-7 p-5 @xl:p-8">
      <header className="flex items-center gap-5">
        <img
          src={site.avatar}
          alt={site.name}
          className="size-20 shrink-0 rounded-2xl object-cover ring-1 ring-white/20 @xl:size-24"
        />
        <div className="min-w-0">
          <h1 className="font-display text-3xl font-semibold tracking-tight @xl:text-4xl">{site.name}</h1>
          <p className="mt-1 text-[15px] text-fog/70">{site.tagline}</p>
        </div>
      </header>

      <div className="flex flex-wrap gap-2">
        <DownloadCv />
        <button type="button" onClick={() => openApp("contact")} className={btn.ghost}>
          Contact me
        </button>
      </div>

      <div className="max-w-[62ch] space-y-3 text-[15px] leading-relaxed text-fog/85">
        {site.about.paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>

      <section>
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">Specifications</h2>
          <button
            type="button"
            onClick={copySpecs}
            className="inline-flex items-center gap-1.5 rounded-md border border-white/15 px-2.5 py-1 text-xs font-medium outline-none transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-sun"
          >
            {copied ? <PiCheckBold className="size-3.5" /> : <PiCopyBold className="size-3.5" />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
        <dl className="divide-y divide-white/10 rounded-lg border border-white/10 bg-white/[0.03]">
          {site.about.specs.map((spec) => (
            <div key={spec.label} className="grid grid-cols-[7.5rem_1fr] gap-3 px-4 py-2.5 text-sm @xl:grid-cols-[10rem_1fr]">
              <dt className="text-fog/55">{spec.label}</dt>
              <dd>{spec.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <h2 className="mb-2.5 font-display text-lg font-semibold">How I work</h2>
        <ul className="space-y-3 text-[15px] leading-relaxed">
          {site.about.howIWork.map((item) => (
            <li key={item.title}>
              <span className="font-semibold">{item.title}</span>{" "}
              <span className="text-fog/75">{item.text}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
