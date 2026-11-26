"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { site } from "@/data/site";
import { APPS, type AppId } from "@/lib/app-meta";
import { isFullscreenSupported, toggleFullscreen } from "@/lib/fullscreen";
import { useOS } from "@/lib/os-store";
import { useSettings } from "@/lib/settings";

type Kind = "in" | "out" | "err" | "link";
interface Line {
  id: number;
  kind: Kind;
  text: string;
  href?: string;
}

const PROMPT = "PS C:\\Users\\visitor>";
const out = (text: string): Omit<Line, "id">[] => text.split("\n").map((t) => ({ kind: "out", text: t }));

const COMMANDS = ["help", "about", "skills", "projects", "experience", "contact", "cv", "open", "theme", "fullscreen", "whoami", "date", "echo", "type", "clear", "exit"];

/** A PowerShell-flavoured terminal that answers questions about me. */
export default function Terminal() {
  const { openApp, closeApp } = useOS();
  const { update } = useSettings();
  const [lines, setLines] = useState<Line[]>(() =>
    [
      { kind: "out" as Kind, text: `${site.name} terminal. Type "help" to see what it can do.` },
      { kind: "out" as Kind, text: "" },
    ].map((l, i) => ({ id: i, ...l })),
  );
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const nextId = useRef(100);

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "end" });
  }, [lines]);

  useEffect(() => {
    input.current?.focus();
  }, []);

  const run = (raw: string): Omit<Line, "id">[] | "clear" => {
    const [cmd, ...args] = raw.trim().split(/\s+/);
    const arg = args.join(" ");

    switch (cmd.toLowerCase()) {
      case "help":
        return out(
          [
            "Commands:",
            "  about         who I am",
            "  skills        what I work with",
            "  projects      things I have built (ls works too)",
            "  experience    where I have worked",
            "  contact       how to reach me",
            "  cv            download my CV",
            "  open <app>    open a window, e.g. open projects, writing, podcast",
            "  theme <name>  change the accent colour",
            "  fullscreen    toggle full screen (Esc leaves it)",
            "  type readme   read my readme",
            "  clear         clear the screen (cls works too)",
            "  exit          close this window",
          ].join("\n"),
        );
      case "about":
      case "whoami":
        return out(`${site.name}\n${site.tagline}\n\n${site.about.paragraphs.join("\n\n")}`);
      case "skills":
        return out(
          site.skills
            .map((g) => `${g.group}\n${g.items.map((s) => `  ${s.name.padEnd(24)}${s.level * 20}%`).join("\n")}`)
            .join("\n\n"),
        );
      case "projects":
      case "ls":
      case "dir":
        return out(
          site.projects.map((p) => `${p.year}  ${p.status.padEnd(12)}${p.name.padEnd(16)}${p.summary}`).join("\n"),
        );
      case "experience":
      case "exp":
        return out(site.experience.map((j) => `${j.period}\n  ${j.role}, ${j.company}`).join("\n\n"));
      case "contact":
        return [
          ...out(`Email  ${site.email}`),
          ...site.socials.map((s) => ({ kind: "link" as Kind, text: `${s.label.padEnd(7)}${s.href}`, href: s.href })),
        ];
      case "cv": {
        const a = document.createElement("a");
        a.href = site.cv.file;
        a.download = site.cv.downloadName;
        a.click();
        return out("Downloading my CV...");
      }
      case "open": {
        const app = APPS.find((a) => a.id === arg.toLowerCase() || a.title.toLowerCase() === arg.toLowerCase());
        if (!app) return [{ kind: "err", text: `open: no app called "${arg}". Try: ${APPS.map((a) => a.id).join(", ")}` }];
        openApp(app.id as AppId);
        return out(`Opening ${app.title}...`);
      }
      case "theme": {
        const accent = site.accents.find((a) => a.id === arg.toLowerCase() || a.name.toLowerCase() === arg.toLowerCase());
        if (!accent) return [{ kind: "err", text: `theme: choose one of ${site.accents.map((a) => a.id).join(", ")}` }];
        update({ accent: accent.id });
        return out(`Accent set to ${accent.name}.`);
      }
      case "fullscreen":
      case "fs":
        if (!isFullscreenSupported()) return [{ kind: "err", text: "fullscreen: this browser doesn't allow it." }];
        void toggleFullscreen();
        return out("Toggling full screen. Press Esc to leave it.");
      case "date":
        return out(new Date().toString());
      case "echo":
        return out(arg);
      case "type":
      case "cat":
        return arg.toLowerCase().startsWith("readme") ? out(site.readme) : [{ kind: "err", text: `type: cannot find "${arg}". Try: type readme` }];
      case "sudo":
        return [{ kind: "err", text: "Nice try. Hiring me doesn't need admin rights." }];
      case "clear":
      case "cls":
        return "clear";
      case "exit":
        closeApp("terminal");
        return [];
      default:
        return [{ kind: "err", text: `${cmd}: command not found. Type "help" for the list.` }];
    }
  };

  const submit = () => {
    const raw = value.trim();
    setValue("");
    setCursor(-1);
    if (!raw) return setLines((l) => [...l, { id: nextId.current++, kind: "in", text: "" }]);

    setHistory((h) => [raw, ...h]);
    const result = run(raw);
    if (result === "clear") return setLines([]);

    setLines((l) => [
      ...l,
      { id: nextId.current++, kind: "in", text: raw },
      ...result.map((r) => ({ id: nextId.current++, ...r })),
    ]);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") return submit();
    if (e.key === "ArrowUp") {
      e.preventDefault();
      const next = Math.min(cursor + 1, history.length - 1);
      if (history[next] !== undefined) {
        setCursor(next);
        setValue(history[next]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = cursor - 1;
      setCursor(next);
      setValue(next >= 0 ? history[next] : "");
    } else if (e.key === "Tab") {
      e.preventDefault();
      const match = COMMANDS.find((c) => value && c.startsWith(value.toLowerCase()));
      if (match) setValue(match);
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    }
  };

  return (
    <div
      className="flex h-full min-h-[300px] cursor-text flex-col bg-black/25 font-mono text-[13px] leading-relaxed"
      onClick={() => input.current?.focus()}
    >
      {/* tab strip, like Windows Terminal */}
      <div className="flex h-9 shrink-0 items-end gap-1 border-b border-white/[0.07] bg-black/20 px-2">
        <span className="rounded-t-md border border-b-0 border-white/10 bg-white/10 px-3 py-1.5 text-xs text-fog/80">
          pwsh
        </span>
      </div>

      <div className="scroll-thin min-h-0 flex-1 overflow-auto p-3">
        {lines.map((l) =>
          l.kind === "in" ? (
            <p key={l.id} className="whitespace-pre-wrap break-words">
              <span className="text-sun">{PROMPT}</span> {l.text}
            </p>
          ) : l.kind === "link" ? (
            <p key={l.id} className="whitespace-pre-wrap break-all">
              <a href={l.href} target="_blank" rel="noopener noreferrer" className="text-sun underline underline-offset-2">
                {l.text}
              </a>
            </p>
          ) : (
            <p key={l.id} className={`whitespace-pre-wrap break-words ${l.kind === "err" ? "text-persimmon" : "text-fog/85"}`}>
              {l.text || "\u00a0"}
            </p>
          ),
        )}

        <div className="flex items-center gap-2">
          <span className="shrink-0 text-sun">{PROMPT}</span>
          <input
            ref={input}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            aria-label="Terminal input"
            className="min-w-0 flex-1 bg-transparent text-fog outline-none"
          />
        </div>
        <div ref={bottom} />
      </div>
    </div>
  );
}
