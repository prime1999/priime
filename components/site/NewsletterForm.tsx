"use client";

import { useState, type FormEvent } from "react";
import { site } from "@/data/site";

type State = { kind: "idle" } | { kind: "sending" } | { kind: "done"; message: string } | { kind: "error"; message: string };

const ERRORS: Record<string, string> = {
  invalid_email: "That email doesn't look right.",
  no_topics: "Pick at least one thing to receive.",
  rate_limited: "Too many tries. Please wait a while.",
  not_configured: "Signup isn't connected yet. Please check back soon.",
};

/** The email signup. Used on article pages, in the Writing app and in the Newsletter app. */
export default function NewsletterForm({ compact = false }: { compact?: boolean }) {
  const [email, setEmail] = useState("");
  const [topics, setTopics] = useState<string[]>(site.newsletter.topics.map((t) => t.id));
  const [trap, setTrap] = useState("");
  const [state, setState] = useState<State>({ kind: "idle" });

  const toggle = (id: string) => setTopics((t) => (t.includes(id) ? t.filter((x) => x !== id) : [...t, id]));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setState({ kind: "sending" });
    try {
      const res = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, topics, website: trap }),
      });
      const data = await res.json();
      setState(res.ok ? { kind: "done", message: data.message } : { kind: "error", message: ERRORS[data.error] ?? "Something went wrong. Please try again." });
    } catch {
      setState({ kind: "error", message: "No connection. Please try again." });
    }
  };

  if (state.kind === "done") {
    return <p role="status" className="rounded-lg border border-sun/40 bg-sun/10 px-4 py-3 text-sm">{state.message}</p>;
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      {!compact && (
        <>
          <h3 className="font-display text-xl font-semibold">{site.newsletter.name}</h3>
          <p className="text-sm leading-relaxed text-fog/70">{site.newsletter.blurb}</p>
        </>
      )}

      <fieldset className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <legend className="sr-only">What to send me</legend>
        {site.newsletter.topics.map((t) => (
          <label key={t.id} className="flex cursor-pointer items-center gap-2">
            <input type="checkbox" checked={topics.includes(t.id)} onChange={() => toggle(t.id)} className="size-4 accent-[var(--sun)]" />
            <span>
              {t.label} <span className="text-fog/50">{t.note}</span>
            </span>
          </label>
        ))}
      </fieldset>

      {/* a hidden field only bots fill in */}
      <input value={trap} onChange={(e) => setTrap(e.target.value)} name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />

      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          aria-label="Email address"
          className="h-11 min-w-0 flex-1 rounded-lg border border-white/15 bg-white/[0.06] px-4 text-sm outline-none placeholder:text-fog/40 focus:border-sun/70"
        />
        <button
          type="submit"
          disabled={state.kind === "sending"}
          className="h-11 rounded-lg bg-sun px-6 text-sm font-semibold text-[#1a1300] outline-none hover:brightness-110 focus-visible:ring-2 focus-visible:ring-fog disabled:opacity-60"
        >
          {state.kind === "sending" ? "Joining..." : "Join the list"}
        </button>
      </div>
      {state.kind === "error" && <p role="alert" className="text-sm text-[#ffb4a3]">{state.message}</p>}
    </form>
  );
}
