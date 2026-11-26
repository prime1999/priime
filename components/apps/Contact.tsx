"use client";

import { useState } from "react";
import { PiArrowUpRightBold, PiCheckBold, PiCopyBold, PiGlobeBold, PiGithubLogoBold, PiLinkedinLogoBold, PiWhatsappLogoBold, PiXLogoBold } from "react-icons/pi";
import type { IconType } from "react-icons";
import { site, type SocialId } from "@/data/site";
import { btn } from "./ui";

const ICONS: Partial<Record<SocialId, IconType>> = {
  github: PiGithubLogoBold,
  linkedin: PiLinkedinLogoBold,
  x: PiXLogoBold,
  whatsapp: PiWhatsappLogoBold,
};

const field =
  "w-full rounded-md border border-white/12 bg-white/[0.05] px-3 py-2 text-sm outline-none transition-colors placeholder:text-fog/35 focus:border-sun/70 focus:bg-white/[0.08]";

/** A mail compose window. "Send" opens your visitor's mail app with everything filled in. */
export default function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const body = `${message}\n\n${name}${email ? `\n${email}` : ""}`;
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject || "Hello from your portfolio")}&body=${encodeURIComponent(body)}`;
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="grid min-h-full @2xl:grid-cols-[15rem_1fr]">
      {/* other ways to reach me */}
      <aside className="space-y-5 border-b border-white/[0.07] p-5 @2xl:border-b-0 @2xl:border-r">
        <p className="text-sm leading-relaxed text-fog/75">{site.contactIntro}</p>

        <div>
          <p className="mb-1 text-xs text-fog/50">Email</p>
          <button
            type="button"
            onClick={copy}
            className="flex w-full items-center justify-between gap-2 rounded-md border border-white/12 px-3 py-2 text-left text-sm outline-none transition-colors hover:bg-white/[0.07] focus-visible:ring-2 focus-visible:ring-sun"
          >
            <span className="truncate">{site.email}</span>
            {copied ? <PiCheckBold className="size-4 shrink-0 text-sun" /> : <PiCopyBold className="size-4 shrink-0 text-fog/55" />}
          </button>
        </div>

        <ul className="space-y-1">
          {site.socials.map((s) => {
            const Icon = ICONS[s.id] ?? PiGlobeBold;
            return (
              <li key={s.id}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-md px-2 py-2 text-sm outline-none transition-colors hover:bg-white/[0.07] focus-visible:ring-2 focus-visible:ring-sun"
                >
                  <Icon className="size-5 text-fog/70" />
                  <span className="min-w-0 flex-1">
                    <span className="block">{s.label}</span>
                    <span className="block truncate text-xs text-fog/50">{s.handle}</span>
                  </span>
                  <PiArrowUpRightBold className="size-3.5 text-fog/40" />
                </a>
              </li>
            );
          })}
        </ul>
      </aside>

      {/* compose */}
      <form onSubmit={send} className="flex flex-col gap-3 p-5">
        <div className="grid gap-3 @xl:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs text-fog/55">Your name</span>
            <input className={field} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-fog/55">Your email</span>
            <input className={field} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
          </label>
        </div>
        <label className="block">
          <span className="mb-1 block text-xs text-fog/55">Subject</span>
          <input className={field} value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="What's this about?" />
        </label>
        <label className="block flex-1">
          <span className="mb-1 block text-xs text-fog/55">Message</span>
          <textarea
            className={`${field} min-h-36 resize-y`}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tell me about the project, the timeline and anything else I should know."
            required
          />
        </label>
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-fog/45">Opens your email app with this message ready to send.</p>
          <button type="submit" className={btn.primary}>Send</button>
        </div>
      </form>
    </div>
  );
}
