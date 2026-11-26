"use client";

import { useEffect, useMemo, useState, type KeyboardEvent } from "react";
import type { IconType } from "react-icons";
import {
  PiAppWindowDuotone,
  PiArrowClockwiseBold,
  PiArrowLeftBold,
  PiArrowRightBold,
  PiArrowsDownUpBold,
  PiArrowUpBold,
  PiCaretDownBold,
  PiCaretRightBold,
  PiDotsThreeBold,
  PiFileCodeDuotone,
  PiFilePdfDuotone,
  PiFileTextDuotone,
  PiFlaskDuotone,
  PiFolderDuotone,
  PiImageDuotone,
  PiLinkSimpleDuotone,
  PiListBulletsBold,
  PiMagnifyingGlassBold,
  PiMicrophoneStageDuotone,
  PiMonitorBold,
  PiPushPinSimpleFill,
  PiSquaresFourBold,
  PiStarFill,
} from "react-icons/pi";
import { buildFs, resolvePath, type FsFile, type FsFolder, type FsNode } from "@/lib/fs";
import { useTapToOpen } from "@/lib/hooks";
import { useOS } from "@/lib/os-store";
import type { PostSummary } from "@/lib/writing";
import type { AppProps } from "./ui";

/* Styled after the Windows 11 File Explorer: command bar, address bar, navigation pane
   with Quick access, a Quick access page with "Folders" and "Recent files", and a status bar. */

type View = "details" | "tiles" | "icons";
type SortKey = "name" | "type";

const KIND: Record<FsFile["kind"], { icon: IconType; color: string }> = {
  pdf: { icon: PiFilePdfDuotone, color: "#ff8f8f" },
  text: { icon: PiFileTextDuotone, color: "#cfe3e8" },
  image: { icon: PiImageDuotone, color: "#7fb4ff" },
  project: { icon: PiFileCodeDuotone, color: "#f2b632" },
  link: { icon: PiLinkSimpleDuotone, color: "#7ddf8b" },
  app: { icon: PiAppWindowDuotone, color: "#ff9a7a" },
  audio: { icon: PiMicrophoneStageDuotone, color: "#1ed760" },
  lab: { icon: PiFlaskDuotone, color: "#b58bf0" },
};

const PINNED = ["Documents", "Projects", "Writing", "Podcast", "Testimonials", "Pictures"];

const normalize = (p: string) => "/" + p.split("/").filter(Boolean).join("/");
const parentOf = (p: string) => normalize(p.split("/").filter(Boolean).slice(0, -1).join("/"));

function NodeIcon({ node, className }: { node: FsNode; className: string }) {
  if (node.type === "folder") return <PiFolderDuotone className={className} style={{ color: "#f2b632" }} />;
  const { icon: Icon, color } = KIND[node.kind];
  return <Icon className={className} style={{ color: node.color ?? color }} />;
}

const typeOf = (n: FsNode) => (n.type === "folder" ? "File folder" : n.label);

function flatten(folder: FsFolder, prefix = ""): { file: FsFile; where: string }[] {
  return folder.children.flatMap((c) =>
    c.type === "folder" ? flatten(c, `${prefix}/${c.name}`) : [{ file: c, where: prefix || "/" }],
  );
}

export default function Explorer({ params }: AppProps) {
  const { openApp } = useOS();
  const tap = useTapToOpen();
  const [posts, setPosts] = useState<PostSummary[]>([]);
  const root = useMemo(() => buildFs({ posts }), [posts]);

  const requested = typeof params?.path === "string" ? normalize(params.path) : "/";
  const [history, setHistory] = useState<string[]>([requested]);
  const [pos, setPos] = useState(0);
  const [view, setView] = useState<View | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "name", dir: 1 });
  const [menu, setMenu] = useState<"sort" | "view" | null>(null);
  const [navOpen, setNavOpen] = useState({ quick: true, pc: true });

  useEffect(() => {
    fetch("/api/writing")
      .then((r) => r.json())
      .then((d) => setPosts(d.posts ?? []))
      .catch(() => undefined);
  }, []);

  const path = history[pos];
  const atRoot = path === "/";
  const folder: FsFolder = resolvePath(root, path) ?? root;
  const segments = path.split("/").filter(Boolean);

  const go = (next: string) => {
    const target = normalize(next);
    if (target === path) return;
    setHistory((h) => [...h.slice(0, pos + 1), target]);
    setPos((p) => p + 1);
    setSelected(null);
    setQuery("");
    setView(null);
  };

  useEffect(() => {
    if (params?.path !== undefined) go(String(params.path));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params?.path]);

  const open = (node: FsNode, from = path) => {
    if (node.type === "folder") return go(`${from === "/" ? "" : from}/${node.name}`);
    const a = node.action;
    if (a.type === "app") openApp(a.app, a.params);
    else if (a.type === "link") window.open(a.href, "_blank", "noopener,noreferrer");
    else {
      const el = document.createElement("a");
      el.href = a.href;
      el.download = a.name;
      el.click();
    }
  };

  const picturesFolder = folder.children.some((c) => c.type === "file" && c.thumb);
  const activeView: View = view ?? (atRoot ? "tiles" : picturesFolder ? "icons" : "details");

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return folder.children
      .filter((c) => c.name.toLowerCase().includes(q))
      .sort((a, b) => {
        if (a.type !== b.type) return a.type === "folder" ? -1 : 1;
        const by = sort.key === "type" ? typeOf(a).localeCompare(typeOf(b)) : 0;
        return (by || a.name.localeCompare(b.name)) * sort.dir;
      });
  }, [folder, query, sort]);

  const folders = items.filter((i): i is FsFolder => i.type === "folder");
  const recent = useMemo(() => (atRoot ? flatten(root).slice(0, 14) : []), [atRoot, root]);
  const selectedNode = items.find((n) => n.name === selected);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).tagName === "INPUT") return;
    if (e.key === "Enter" && selectedNode) open(selectedNode);
    else if (e.key === "Backspace") go(parentOf(path));
    else if (e.altKey && e.key === "ArrowLeft") setPos((p) => Math.max(0, p - 1));
    else if (e.altKey && e.key === "ArrowRight") setPos((p) => Math.min(history.length - 1, p + 1));
    else if (e.key === "Escape") setMenu(null);
  };

  const navBtn = "grid size-8 place-items-center rounded-md outline-none transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-sun disabled:opacity-30 disabled:hover:bg-transparent";
  const cmd = "flex h-9 items-center gap-2 rounded-md px-3 text-[13.5px] outline-none transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-sun disabled:opacity-35 disabled:hover:bg-transparent";
  const menuBox = "absolute left-0 top-10 z-30 min-w-40 rounded-lg border border-white/15 bg-[#0c1b21]/90 p-1 text-[13.5px] shadow-xl backdrop-blur-xl";
  const menuItem = (active: boolean) => `flex w-full items-center justify-between gap-6 rounded-md px-3 py-2 text-left hover:bg-white/10 ${active ? "font-semibold" : ""}`;

  /** One item, drawn in the current view. */
  const renderItem = (node: FsNode, where = path) => {
    const active = selected === node.name + where;
    const image = node.type === "file" ? node.thumb : undefined;
    const common = {
      onPointerDown: (e: React.PointerEvent) => e.stopPropagation(),
      onClick: () => (tap ? open(node, where) : setSelected(node.name + where)),
      onDoubleClick: () => open(node, where),
      onKeyDown: (e: KeyboardEvent) => e.key === "Enter" && open(node, where),
    };
    const sub = node.type === "folder" ? (where === "/" ? "This PC" : `This PC${where.replaceAll("/", "\\")}`) : typeOf(node);

    if (activeView === "icons") {
      return (
        <button key={node.name + where} type="button" {...common} className={`flex flex-col items-center gap-2 rounded-md p-2 text-center outline-none focus-visible:ring-2 focus-visible:ring-sun ${active ? "bg-sun/15 ring-1 ring-sun/40" : "hover:bg-white/[0.07]"}`}>
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt="" loading="lazy" draggable={false} className="aspect-[4/3] w-full rounded-md object-cover shadow-md ring-1 ring-white/15" />
          ) : (
            <NodeIcon node={node} className="size-[56px]" />
          )}
          <span className="line-clamp-2 break-words text-[12.5px] leading-tight">{node.name}</span>
        </button>
      );
    }

    if (activeView === "tiles") {
      return (
        <button key={node.name + where} type="button" {...common} className={`flex items-center gap-3 rounded-md p-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-sun ${active ? "bg-sun/15 ring-1 ring-sun/40" : "hover:bg-white/[0.07]"}`}>
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt="" loading="lazy" draggable={false} className="size-14 shrink-0 rounded object-cover ring-1 ring-white/15" />
          ) : (
            <NodeIcon node={node} className="size-14 shrink-0" />
          )}
          <span className="min-w-0">
            <span className="block truncate text-[14px]">{node.name}</span>
            <span className="block truncate text-[12.5px] text-fog/55">{sub}</span>
            {node.type === "folder" && <PiPushPinSimpleFill className="mt-0.5 size-3 text-fog/45" aria-hidden />}
          </span>
        </button>
      );
    }

    return (
      <button key={node.name + where} type="button" role="row" {...common} className={`grid w-full grid-cols-[1fr_6rem] items-center gap-3 border-b border-white/[0.04] px-4 py-2 text-left text-sm outline-none focus-visible:bg-white/10 @xl:grid-cols-[1fr_11rem_7rem] ${active ? "bg-sun/15" : "hover:bg-white/[0.06]"}`}>
        <span className="flex min-w-0 items-center gap-2.5">
          <NodeIcon node={node} className="size-5 shrink-0" />
          <span className="truncate">{node.name}</span>
        </span>
        <span className="hidden truncate text-fog/60 @xl:block">{typeOf(node)}</span>
        <span className="truncate text-fog/60">{node.type === "file" && node.modified ? node.modified : ""}</span>
      </button>
    );
  };

  const gridClass = activeView === "icons" ? "grid-cols-[repeat(auto-fill,minmax(116px,1fr))]" : "grid-cols-[repeat(auto-fill,minmax(250px,1fr))]";

  return (
    <div tabIndex={0} onKeyDown={onKeyDown} onClick={() => setMenu(null)} className="flex h-full min-h-[380px] flex-col outline-none">
      {/* command bar */}
      <div className="relative flex shrink-0 items-center gap-0.5 border-b border-white/[0.07] px-2 py-1.5">
        <button type="button" className={cmd} disabled={!selectedNode} onClick={() => selectedNode && open(selectedNode)}>
          Open
        </button>
        <span aria-hidden className="mx-1 h-5 w-px bg-white/15" />

        <div className="relative">
          <button type="button" className={cmd} aria-expanded={menu === "sort"} onClick={(e) => { e.stopPropagation(); setMenu(menu === "sort" ? null : "sort"); }}>
            <PiArrowsDownUpBold className="size-4" /> Sort <PiCaretDownBold className="size-3 text-fog/50" />
          </button>
          {menu === "sort" && (
            <div className={menuBox} onClick={(e) => e.stopPropagation()}>
              {(["name", "type"] as SortKey[]).map((k) => (
                <button key={k} type="button" className={menuItem(sort.key === k)} onClick={() => { setSort((s) => ({ ...s, key: k })); setMenu(null); }}>
                  {k === "name" ? "Name" : "Type"} {sort.key === k && "✓"}
                </button>
              ))}
              <hr className="my-1 border-white/10" />
              {([[1, "Ascending"], [-1, "Descending"]] as [1 | -1, string][]).map(([d, label]) => (
                <button key={label} type="button" className={menuItem(sort.dir === d)} onClick={() => { setSort((s) => ({ ...s, dir: d })); setMenu(null); }}>
                  {label} {sort.dir === d && "✓"}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="relative">
          <button type="button" className={cmd} aria-expanded={menu === "view"} onClick={(e) => { e.stopPropagation(); setMenu(menu === "view" ? null : "view"); }}>
            <PiListBulletsBold className="size-4" /> View <PiCaretDownBold className="size-3 text-fog/50" />
          </button>
          {menu === "view" && (
            <div className={menuBox} onClick={(e) => e.stopPropagation()}>
              {([["details", "Details"], ["tiles", "Tiles"], ["icons", "Large icons"]] as [View, string][]).map(([v, label]) => (
                <button key={v} type="button" className={menuItem(activeView === v)} onClick={() => { setView(v); setMenu(null); }}>
                  {label} {activeView === v && "✓"}
                </button>
              ))}
            </div>
          )}
        </div>

        <button type="button" className={`${cmd} !px-2`} disabled aria-label="More"><PiDotsThreeBold className="size-5" /></button>
      </div>

      {/* navigation row */}
      <div className="flex shrink-0 items-center gap-1.5 px-2 py-2">
        <button type="button" aria-label="Back" className={navBtn} disabled={pos === 0} onClick={() => setPos((p) => p - 1)}><PiArrowLeftBold className="size-4" /></button>
        <button type="button" aria-label="Forward" className={navBtn} disabled={pos >= history.length - 1} onClick={() => setPos((p) => p + 1)}><PiArrowRightBold className="size-4" /></button>
        <button type="button" aria-label="Up" className={navBtn} disabled={atRoot} onClick={() => go(parentOf(path))}><PiArrowUpBold className="size-4" /></button>

        <nav aria-label="Address" className="flex h-9 min-w-0 flex-1 items-center gap-0.5 overflow-hidden rounded-md border border-white/10 bg-white/[0.05] px-2 text-[13.5px]">
          {atRoot ? (
            <span className="flex items-center gap-2 px-1"><PiStarFill className="size-4 text-sun" /><PiCaretRightBold className="size-3 text-fog/35" />Quick access</span>
          ) : (
            <>
              <button type="button" onClick={() => go("/")} className="flex shrink-0 items-center gap-1.5 rounded px-1.5 py-0.5 hover:bg-white/10"><PiMonitorBold className="size-4" /> This PC</button>
              {segments.map((seg, i) => (
                <span key={seg + i} className="flex min-w-0 items-center gap-0.5">
                  <PiCaretRightBold className="size-3 shrink-0 text-fog/35" />
                  <button type="button" onClick={() => go("/" + segments.slice(0, i + 1).join("/"))} className="truncate rounded px-1.5 py-0.5 hover:bg-white/10">{seg}</button>
                </span>
              ))}
            </>
          )}
          <button type="button" aria-label="Refresh" onClick={() => setSelected(null)} className="ml-auto grid size-7 shrink-0 place-items-center rounded hover:bg-white/10"><PiArrowClockwiseBold className="size-4" /></button>
        </nav>

        <label className="relative hidden w-52 @xl:block">
          <PiMagnifyingGlassBold className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-fog/50" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search ${atRoot ? "Quick access" : folder.name}`} aria-label="Search this folder" className="h-9 w-full rounded-md border border-white/10 bg-white/[0.05] pl-3 pr-9 text-[13.5px] outline-none placeholder:text-fog/40 focus:border-sun/60" />
        </label>
      </div>

      <div className="flex min-h-0 flex-1">
        {/* navigation pane */}
        <nav aria-label="Folders" className="scroll-thin hidden w-52 shrink-0 overflow-auto px-2 pb-2 text-[13.5px] @2xl:block">
          <button type="button" onClick={() => setNavOpen((s) => ({ ...s, quick: !s.quick }))} className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 hover:bg-white/[0.07]">
            {navOpen.quick ? <PiCaretDownBold className="size-3" /> : <PiCaretRightBold className="size-3" />}
            <PiStarFill className="size-4 text-sun" /> <span className={atRoot ? "font-semibold" : ""} onClick={(e) => { e.stopPropagation(); go("/"); }}>Quick access</span>
          </button>
          {navOpen.quick && root.children.filter((c) => PINNED.includes(c.name)).map((c) => (
            <button key={c.name} type="button" onClick={() => go("/" + c.name)} className={`flex w-full items-center gap-2 rounded-md py-1.5 pl-8 pr-2 text-left hover:bg-white/[0.07] ${segments[0] === c.name ? "bg-white/12" : ""}`}>
              <NodeIcon node={c} className="size-4 shrink-0" /> <span className="min-w-0 flex-1 truncate">{c.name}</span>
              <PiPushPinSimpleFill className="size-3 text-fog/45" />
            </button>
          ))}

          <button type="button" onClick={() => setNavOpen((s) => ({ ...s, pc: !s.pc }))} className="mt-1 flex w-full items-center gap-2 rounded-md px-2 py-1.5 hover:bg-white/[0.07]">
            {navOpen.pc ? <PiCaretDownBold className="size-3" /> : <PiCaretRightBold className="size-3" />}
            <PiMonitorBold className="size-4" /> This PC
          </button>
          {navOpen.pc && root.children.map((c) => (
            <button key={`pc-${c.name}`} type="button" onClick={() => go("/" + c.name)} className="flex w-full items-center gap-2 rounded-md py-1.5 pl-8 pr-2 text-left hover:bg-white/[0.07]">
              <NodeIcon node={c} className="size-4 shrink-0" /> <span className="truncate">{c.name}</span>
            </button>
          ))}
        </nav>

        {/* content */}
        <div className="scroll-thin min-w-0 flex-1 overflow-auto border-l border-white/[0.06]" onPointerDown={() => setSelected(null)}>
          {atRoot && !query ? (
            <div className="p-3">
              <h2 className="flex items-center gap-2 px-1 pb-2 text-[13.5px]"><PiCaretDownBold className="size-3 text-fog/60" /> Folders ({folders.length})</h2>
              <div className={`grid gap-1 ${gridClass}`}>{folders.map((f) => renderItem(f, "/"))}</div>

              <h2 className="mt-5 flex items-center gap-2 px-1 pb-2 text-[13.5px]"><PiCaretDownBold className="size-3 text-fog/60" /> Recent files ({recent.length})</h2>
              <div role="table" aria-label="Recent files">
                {recent.map(({ file, where }) => (
                  <div key={file.name + where}>{renderItem(file, where)}</div>
                ))}
              </div>
            </div>
          ) : items.length === 0 ? (
            <p className="p-10 text-center text-sm text-fog/50">{query ? "No items match your search." : "This folder is empty."}</p>
          ) : activeView === "details" ? (
            <div role="table" aria-label={folder.name}>
              <div className="sticky top-0 z-10 grid grid-cols-[1fr_6rem] gap-3 border-b border-white/[0.07] bg-[#0a1a20]/70 px-4 py-2 text-xs text-fog/50 backdrop-blur-md @xl:grid-cols-[1fr_11rem_7rem]">
                <span>Name</span><span className="hidden @xl:block">Type</span><span>Modified</span>
              </div>
              {items.map((n) => renderItem(n))}
            </div>
          ) : (
            <div className={`grid gap-1 p-3 ${gridClass}`}>{items.map((n) => renderItem(n))}</div>
          )}
        </div>
      </div>

      {/* status bar */}
      <div className="flex h-8 shrink-0 items-center gap-5 border-t border-white/[0.07] px-3 text-xs text-fog/60">
        <span>{atRoot && !query ? folders.length + recent.length : items.length} items</span>
        {selectedNode && <span className="truncate">{selectedNode.name} selected</span>}
        <span className="ml-auto flex gap-1">
          {([["details", PiListBulletsBold, "Details"], ["icons", PiSquaresFourBold, "Large icons"]] as [View, IconType, string][]).map(([v, Icon, label]) => (
            <button key={v} type="button" aria-label={label} aria-pressed={activeView === v} onClick={() => setView(v)} className={`grid size-6 place-items-center rounded outline-none focus-visible:ring-2 focus-visible:ring-sun ${activeView === v ? "bg-white/15" : "hover:bg-white/10"}`}>
              <Icon className="size-3.5" />
            </button>
          ))}
        </span>
      </div>
    </div>
  );
}
