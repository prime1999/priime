/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import gsap from "gsap";
import {
  PiMicrophoneBold,
  PiPaperPlaneRightBold,
  PiSpeakerHighBold,
  PiSpeakerSlashBold,
  PiStopBold,
  PiXBold,
} from "react-icons/pi";
import { site } from "@/data/site";
import { getApp, type AppId } from "@/lib/app-meta";
import { localAssistant, type AssistantAction } from "@/lib/assistant-local";
import { usePanel } from "@/lib/hooks";
import { useOS } from "@/lib/os-store";
import { useSettings } from "@/lib/settings";
import Portal from "./Portal";

type Status = "idle" | "listening" | "thinking" | "speaking";
interface Msg {
  id: number;
  role: "user" | "assistant";
  text: string;
}

const SUGGESTIONS = [
  "Tell me about priime",
  "Show me the projects",
  "Open the testimonials",
  "Explain the Skills app",
  "Download the CV",
];

const MUTE_KEY = "priime:assistant-muted";
const FROM = { y: -24, opacity: 0, scale: 0.9 };

/** The glowing orb. It spins while thinking and pulses while listening or speaking. */
function Orb({ status, size = "size-10" }: { status: Status; size?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    gsap.killTweensOf(el);
    gsap.set(el, { scale: 1, rotation: 0 });

    if (status === "listening")
      gsap.to(el, {
        scale: 1.22,
        duration: 0.55,
        yoyo: true,
        repeat: -1,
        ease: "sine.inOut",
      });
    else if (status === "speaking")
      gsap.to(el, {
        scale: 1.12,
        duration: 0.3,
        yoyo: true,
        repeat: -1,
        ease: "sine.inOut",
      });
    else if (status === "thinking")
      gsap.to(el, { rotation: 360, duration: 1.1, repeat: -1, ease: "none" });
    return () => {
      gsap.killTweensOf(el);
    };
  }, [status]);

  return (
    <span
      ref={ref}
      aria-hidden
      className={`${size} shrink-0 rounded-full shadow-[0_0_24px_-2px_color-mix(in_oklab,var(--sun)_70%,transparent)]`}
      style={{
        background:
          "conic-gradient(from 0deg, var(--sun), #4fc4c0, #ef6b45, var(--sun))",
      }}
    />
  );
}

export default function Assistant() {
  const { panel, togglePanel, closePanel, wins, openApp, toggleDesktop, lock } =
    useOS();
  const { update } = useSettings();
  const open = panel === "assistant";
  const { ref, mounted } = usePanel(open, FROM);

  const [messages, setMessages] = useState<Msg[]>(() => [
    { id: 0, role: "assistant", text: site.assistant.greeting },
  ]);
  const [input, setInput] = useState("");
  const [heard, setHeard] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [muted, setMuted] = useState(false);
  const [note, setNote] = useState("");
  const [canListen, setCanListen] = useState(false);

  const recognition = useRef<any>(null);
  const abort = useRef<AbortController | null>(null);
  const nextId = useRef(1);
  const list = useRef<HTMLDivElement>(null);
  const mutedRef = useRef(false);

  useEffect(() => {
    setCanListen(
      Boolean(
        (window as any).SpeechRecognition ||
        (window as any).webkitSpeechRecognition,
      ),
    );
    try {
      const saved = localStorage.getItem(MUTE_KEY) === "1";
      setMuted(saved);
      mutedRef.current = saved;
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    list.current?.scrollTo({
      top: list.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, heard, status]);

  /* ───────── speaking ───────── */
  const stopSpeaking = useCallback(() => {
    if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
  }, []);

  const speak = useCallback((text: string) => {
    if (mutedRef.current || typeof speechSynthesis === "undefined")
      return setStatus("idle");
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const lang = (navigator.language || "en-US").slice(0, 2);
    const voices = speechSynthesis.getVoices();
    utterance.voice =
      voices.find(
        (v) =>
          v.lang.startsWith(lang) &&
          /natural|google|aria|jenny|samantha/i.test(v.name),
      ) ??
      voices.find((v) => v.lang.startsWith(lang)) ??
      null;
    utterance.rate = 1.03;
    utterance.onstart = () => setStatus("speaking");
    utterance.onend = () => setStatus("idle");
    utterance.onerror = () => setStatus("idle");
    speechSynthesis.speak(utterance);
  }, []);

  /* ───────── doing things ───────── */
  const run = useCallback(
    (action: AssistantAction) => {
      const a = action.args ?? {};
      switch (action.name) {
        case "open_app":
          if (typeof a.app === "string") openApp(a.app as AppId);
          break;
        case "open_project":
          openApp("projects", { projectId: a.project_id });
          break;
        case "open_folder":
          openApp("files", { path: a.path });
          break;
        case "open_testimonial":
          openApp("photos", {
            set: "testimonials",
            index: Number(a.index) || 0,
          });
          break;
        case "open_post":
          openApp("writing", { slug: a.slug });
          break;
        case "play_podcast":
          openApp("podcast", {
            show: a.show,
            episode: a.episode ?? "latest",
            autoplay: true,
          });
          break;
        case "set_accent":
          if (typeof a.accent === "string") update({ accent: a.accent });
          break;
        case "download_cv": {
          const link = document.createElement("a");
          link.href = site.cv.file;
          link.download = site.cv.downloadName;
          link.click();
          break;
        }
        case "show_desktop":
          toggleDesktop();
          break;
        case "lock_screen":
          lock();
          break;
        case "open_calendar":
          togglePanel("calendar");
          break;
      }
    },
    [openApp, update, toggleDesktop, lock, togglePanel],
  );

  /* ───────── asking ───────── */
  const ask = useCallback(
    async (raw: string) => {
      const text = raw.trim();
      if (!text) return;

      stopSpeaking();
      abort.current?.abort();
      setNote("");
      setHeard("");
      setInput("");

      const userMsg: Msg = { id: nextId.current++, role: "user", text };
      const history = [...messages, userMsg];
      setMessages(history);
      setStatus("thinking");

      const controller = new AbortController();
      abort.current = controller;

      let reply = "";
      let actions: AssistantAction[] = [];

      try {
        const openTitles = (Object.keys(wins) as AppId[])
          .filter((id) => wins[id].open)
          .map((id) => getApp(id).title);
        const res = await fetch("/api/assistant", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: history.map((m) => ({ role: m.role, text: m.text })),
            open: openTitles,
          }),
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(String(res.status));
        const data = await res.json();
        reply = data.reply;
        actions = data.actions ?? [];
      } catch (error) {
        if ((error as Error).name === "AbortError") return;
        // No key, no connection, or Gemini is down: answer from the built-in helper.
        const local = localAssistant(text);
        reply = local.reply;
        actions = local.actions;
        setNote("Offline mode: simple commands only.");
      }

      setMessages((m) => [
        ...m,
        { id: nextId.current++, role: "assistant", text: reply },
      ]);
      actions.forEach((action, i) =>
        setTimeout(() => run(action), 350 + i * 600),
      );
      speak(reply);
      if (mutedRef.current) setStatus("idle");
    },
    [messages, wins, run, speak, stopSpeaking],
  );

  /* ───────── listening ───────── */
  const stopListening = useCallback(() => {
    recognition.current?.abort?.();
    recognition.current = null;
    setHeard("");
    setStatus((s) => (s === "listening" ? "idle" : s));
  }, []);

  const startListening = useCallback(() => {
    const SR =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
    if (!SR)
      return setNote(
        "Voice input isn't supported in this browser. Type instead.",
      );

    stopSpeaking();
    abort.current?.abort();
    const rec = new SR();
    rec.lang = navigator.language || "en-US";
    rec.interimResults = true;
    rec.continuous = false;

    let finalText = "";
    rec.onresult = (event: any) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const r = event.results[i];
        if (r.isFinal) finalText += r[0].transcript;
        else interim += r[0].transcript;
      }
      setHeard(finalText || interim);
    };
    rec.onerror = (event: any) => {
      setStatus("idle");
      setHeard("");
      setNote(
        event.error === "not-allowed" || event.error === "service-not-allowed"
          ? "Microphone access is blocked. Allow it in your browser, or type instead."
          : event.error === "no-speech"
            ? "I didn't hear anything. Try again."
            : "Voice input stopped. Try again, or type instead.",
      );
    };
    rec.onend = () => {
      recognition.current = null;
      if (finalText.trim()) void ask(finalText);
      else setStatus((s) => (s === "listening" ? "idle" : s));
    };

    recognition.current = rec;
    setNote("");
    setStatus("listening");
    try {
      rec.start();
    } catch {
      setStatus("idle");
    }
  }, [ask, stopSpeaking]);

  // Leaving the panel stops everything.
  useEffect(() => {
    if (!open) {
      stopListening();
      stopSpeaking();
      abort.current?.abort();
      setStatus("idle");
    }
  }, [open, stopListening, stopSpeaking]);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    mutedRef.current = next;
    try {
      localStorage.setItem(MUTE_KEY, next ? "1" : "0");
    } catch {
      /* ignore */
    }
    if (next) stopSpeaking();
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    void ask(input);
  };

  const statusText =
    status === "listening"
      ? "Listening..."
      : status === "thinking"
        ? "Thinking..."
        : status === "speaking"
          ? "Speaking..."
          : site.assistant.name;

  const iconBtn =
    "grid size-9 place-items-center rounded-full outline-none transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-sun";

  return (
    <Portal>
      {/* collapsed: a small pill, top centre */}
      {!open && (
        <div className="pointer-events-none fixed inset-x-0 top-2 z-[65] flex justify-center">
          <button
            type="button"
            onClick={() => togglePanel("assistant")}
            aria-label={`${site.assistant.name} (Ctrl + J)`}
            className="mica mica-strong pointer-events-auto flex h-9 items-center gap-2.5 rounded-full pl-2 pr-4 text-[13px] font-medium outline-none transition-transform hover:scale-[1.03] focus-visible:ring-2 focus-visible:ring-sun"
          >
            <Orb status="idle" size="size-5" />
            <span className="hidden sm:inline font-nevera tracking-wide">
              {site.assistant.name}
            </span>
            <PiMicrophoneBold className="size-4 text-fog/70" />
          </button>
        </div>
      )}

      {/* expanded: the assistant */}
      {mounted && (
        <div className="pointer-events-none fixed inset-x-0 top-2 z-[65] flex justify-center px-2">
          <div
            ref={ref}
            role="dialog"
            aria-label={site.assistant.name}
            className="mica mica-strong pointer-events-auto w-[min(560px,100%)] overflow-hidden rounded-2xl"
          >
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
              <Orb status={status} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{statusText}</p>
                <p className="truncate text-xs text-fog/55">
                  {status === "idle"
                    ? "Ask about the work, or tell me what to open"
                    : "Powered by Groq"}
                </p>
              </div>
              {status === "speaking" && (
                <button
                  type="button"
                  aria-label="Stop speaking"
                  onClick={() => {
                    stopSpeaking();
                    setStatus("idle");
                  }}
                  className={iconBtn}
                >
                  <PiStopBold className="size-4" />
                </button>
              )}
              <button
                type="button"
                aria-label={muted ? "Unmute voice" : "Mute voice"}
                aria-pressed={muted}
                onClick={toggleMute}
                className={iconBtn}
              >
                {muted ? (
                  <PiSpeakerSlashBold className="size-4" />
                ) : (
                  <PiSpeakerHighBold className="size-4" />
                )}
              </button>
              <button
                type="button"
                aria-label="Close"
                onClick={closePanel}
                className={iconBtn}
              >
                <PiXBold className="size-4" />
              </button>
            </div>

            <div
              ref={list}
              className="scroll-thin max-h-[min(300px,40vh)] space-y-2.5 overflow-auto px-4 py-3 text-[14px] leading-relaxed"
            >
              {messages.map((m) =>
                m.role === "user" ? (
                  <p
                    key={m.id}
                    className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-white/12 px-3.5 py-2"
                  >
                    {m.text}
                  </p>
                ) : (
                  <p key={m.id} className="max-w-[92%] text-fog/90">
                    {m.text}
                  </p>
                ),
              )}
              {heard && (
                <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-sun/20 px-3.5 py-2 text-fog/90">
                  {heard}
                </p>
              )}
              {status === "thinking" && <p className="text-fog/50">...</p>}
            </div>

            {messages.length === 1 && (
              <div className="flex flex-wrap gap-1.5 px-4 pb-3">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => void ask(s)}
                    className="rounded-full border border-white/15 px-3 py-1.5 text-xs text-fog/85 outline-none transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-sun"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            {note && <p className="px-4 pb-2 text-xs text-fog/55">{note}</p>}

            <form
              onSubmit={submit}
              className="flex items-center gap-2 border-t border-white/10 p-3"
            >
              <button
                type="button"
                onClick={
                  status === "listening" ? stopListening : startListening
                }
                disabled={!canListen}
                aria-label={status === "listening" ? "Stop listening" : "Speak"}
                aria-pressed={status === "listening"}
                title={
                  canListen
                    ? "Speak"
                    : "Voice input isn't supported in this browser"
                }
                className={`grid size-11 shrink-0 place-items-center rounded-full outline-none transition-colors focus-visible:ring-2 focus-visible:ring-sun disabled:opacity-40 ${
                  status === "listening"
                    ? "bg-sun text-[#1a1300]"
                    : "bg-white/12 hover:bg-white/20"
                }`}
              >
                <PiMicrophoneBold className="size-5" />
              </button>
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type or press the mic"
                aria-label="Message"
                autoFocus
                className="h-11 min-w-0 flex-1 rounded-full border border-white/12 bg-white/[0.06] px-4 text-sm outline-none placeholder:text-fog/40 focus:border-sun/60"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                aria-label="Send"
                className="grid size-11 shrink-0 place-items-center rounded-full bg-white/12 outline-none transition-colors hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-sun disabled:opacity-40"
              >
                <PiPaperPlaneRightBold className="size-5" />
              </button>
            </form>
          </div>
        </div>
      )}
    </Portal>
  );
}
