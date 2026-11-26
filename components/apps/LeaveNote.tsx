"use client";

import { useState, type FormEvent } from "react";
import { PiPushPinFill } from "react-icons/pi";
import { site } from "@/data/site";
import { btn } from "./ui";

type State = "idle" | "sending" | "sent" | "error";
const ERRORS: Record<string, string> = {
  rate_limited: "You've sent a few already. Please try again later.",
  invalid_message: "Write at least a few words (up to 800 characters).",
  not_configured: "The drop box isn't connected yet. Please check back soon.",
};

const field = "w-full rounded-md border border-white/12 bg-white/[0.05] px-3 py-2 text-sm outline-none transition-colors placeholder:text-fog/35 focus:border-sun/70 focus:bg-white/[0.08]";

/** A drop box: visitors leave a note, and only the owner can ever read it. */
export default function LeaveNote() {
  const [message, setMessage] = useState("");
  const [contact, setContact] = useState("");
  const [trap, setTrap] = useState("");
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState("");

  const send = async (e: FormEvent) => {
    e.preventDefault();
    setState("sending");
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, contact, website: trap }),
      });
      const data = await res.json();
      if (res.ok) {
        setState("sent");
        setMessage("");
        setContact("");
      } else {
        setError(ERRORS[data.error] ?? "Something went wrong. Please try again.");
        setState("error");
      }
    } catch {
      setError("No connection. Please try again.");
      setState("error");
    }
  };

  return (
    <div className="space-y-6 p-5 @xl:p-7">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">Leave a note</h1>
        <p className="mt-1.5 text-[14.5px] text-fog/70">An idea, a question, something I should look at. Only I can read what you write here.</p>
      </div>

      {site.pinnedNotes.length > 0 && (
        <section aria-label="Pinned notes">
          <h2 className="mb-2 text-sm font-semibold">Pinned</h2>
          <ul className="space-y-1.5">
            {site.pinnedNotes.map((n) => (
              <li key={n} className="flex items-start gap-2.5 rounded-lg border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-[14px]">
                <PiPushPinFill className="mt-0.5 size-4 shrink-0 text-sun" />
                {n}
              </li>
            ))}
          </ul>
        </section>
      )}

      {state === "sent" ? (
        <div role="status" className="rounded-lg border border-sun/40 bg-sun/10 p-4 text-sm">
          <p className="font-semibold">Thank you. I got it.</p>
          <button type="button" onClick={() => setState("idle")} className="mt-2 text-fog/70 underline underline-offset-4">Leave another</button>
        </div>
      ) : (
        <form onSubmit={send} className="space-y-3">
          <label className="block">
            <span className="mb-1 block text-xs text-fog/55">Your note</span>
            <textarea className={`${field} min-h-32 resize-y`} value={message} onChange={(e) => setMessage(e.target.value)} maxLength={800} required placeholder="Write here..." />
            <span className="mt-1 block text-right text-xs tabular-nums text-fog/40">{message.length}/800</span>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-fog/55">How can I reach you? (optional)</span>
            <input className={field} value={contact} onChange={(e) => setContact(e.target.value)} maxLength={120} placeholder="Email or handle, only if you want a reply" />
          </label>
          <input value={trap} onChange={(e) => setTrap(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-fog/45">Notes with links are held for review.</p>
            <button type="submit" disabled={state === "sending" || message.trim().length < 3} className={`${btn.primary} disabled:opacity-50`}>
              {state === "sending" ? "Sending..." : "Leave note"}
            </button>
          </div>
          {state === "error" && <p role="alert" className="text-sm text-[#ffb4a3]">{error}</p>}
        </form>
      )}
    </div>
  );
}
