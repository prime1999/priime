"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/data/site";

const KEY = "priime:notes";

/** Notepad. Visitors can type in it; it saves in their own browser. */
export default function Notes() {
  const [text, setText] = useState(site.readme);
  const [pos, setPos] = useState({ line: 1, col: 1 });
  const area = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved !== null) setText(saved);
    } catch {
      /* ignore */
    }
  }, []);

  const change = (value: string) => {
    setText(value);
    try {
      localStorage.setItem(KEY, value);
    } catch {
      /* ignore */
    }
  };

  const track = () => {
    const el = area.current;
    if (!el) return;
    const before = el.value.slice(0, el.selectionStart);
    const rows = before.split("\n");
    setPos({ line: rows.length, col: rows[rows.length - 1].length + 1 });
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "readme.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex h-full min-h-[280px] flex-col bg-[#f4efe0] text-[#2b2616]">
      <div className="flex h-9 shrink-0 items-center gap-1 border-b border-black/10 bg-black/[0.04] px-2 text-[13px]">
        <button type="button" onClick={download} className="rounded px-2.5 py-1 outline-none hover:bg-black/10 focus-visible:ring-2 focus-visible:ring-[#b88a14]">
          Save as .txt
        </button>
        <button type="button" onClick={() => change(site.readme)} className="rounded px-2.5 py-1 outline-none hover:bg-black/10 focus-visible:ring-2 focus-visible:ring-[#b88a14]">
          Reset
        </button>
      </div>

      <textarea
        ref={area}
        value={text}
        onChange={(e) => change(e.target.value)}
        onKeyUp={track}
        onClick={track}
        spellCheck={false}
        aria-label="readme.txt"
        className="scroll-thin min-h-0 flex-1 resize-none bg-transparent p-4 font-mono text-[13.5px] leading-relaxed outline-none"
      />

      <div className="flex h-7 shrink-0 items-center gap-5 border-t border-black/10 bg-black/[0.04] px-3 text-xs text-black/55">
        <span>Ln {pos.line}, Col {pos.col}</span>
        <span>{text.length} characters</span>
        <span className="ml-auto">UTF-8</span>
      </div>
    </div>
  );
}
