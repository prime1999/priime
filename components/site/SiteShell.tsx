import Link from "next/link";
import type { ReactNode } from "react";
import { site } from "@/data/site";
import NewsletterForm from "./NewsletterForm";

/** Frame for the real, shareable pages (articles, episodes). They skip the boot and lock screens. */
export default function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-ink text-fog [background-image:radial-gradient(80%_50%_at_50%_-10%,color-mix(in_oklab,var(--sun)_16%,transparent),transparent)]">
      <header className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-5 py-5">
        <Link href="/writing" className="flex items-center gap-2.5 font-display text-lg font-semibold tracking-tight">
          <span className="grid size-8 place-items-center rounded-lg bg-sun text-base font-bold text-[#1a1300]">p</span>
          {site.name}
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          <Link href="/writing" className="rounded-md px-3 py-1.5 hover:bg-white/10">Writing</Link>
          <Link href="/" className="rounded-md border border-white/15 px-3 py-1.5 hover:bg-white/10">Open the desktop</Link>
        </nav>
      </header>

      <main className="mx-auto max-w-3xl px-5 pb-16">{children}</main>

      <footer className="border-t border-white/10">
        <div className="mx-auto max-w-3xl px-5 py-10">
          <NewsletterForm />
          <p className="mt-8 text-xs text-fog/45">{site.name}. {site.tagline}</p>
        </div>
      </footer>
    </div>
  );
}
