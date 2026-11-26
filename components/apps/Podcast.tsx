"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  PiArrowClockwiseBold,
  PiArrowCounterClockwiseBold,
  PiArrowSquareOutBold,
  PiCheckCircleFill,
  PiClockBold,
  PiHouseBold,
  PiMagnifyingGlassBold,
  PiMicrophoneStageFill,
  PiPauseFill,
  PiPlayFill,
  PiPlusCircleBold,
  PiSkipBackFill,
  PiSkipForwardFill,
  PiSpeakerHighBold,
  PiSpeakerSlashBold,
  PiBooksBold,
} from "react-icons/pi";
import { site, type PodcastShow } from "@/data/site";
import { useTapToOpen } from "@/lib/hooks";
import { useOS } from "@/lib/os-store";
import { formatTime, usePlayer, type Track } from "@/lib/player";
import type { Episode } from "@/lib/podcast";
import type { AppProps } from "./ui";

/* A music-app layout (library, show page, now-playing panel, player bar) for podcasts. */

const GREEN = "#1ed760";
const MUTED = "text-[#b3b3b3]";
const RATES = [1, 1.25, 1.5, 1.75, 2, 0.75];
const SAVED_KEY = "priime:saved-episodes";

interface FeedState {
  status: "loading" | "ok" | "error";
  cover?: string;
  episodes: Episode[];
}
type Filter = "all" | "progress" | "saved";

const toTrack = (show: PodcastShow, feed: FeedState, e: Episode): Track => ({
  id: e.id,
  showId: show.id,
  show: show.title,
  title: e.title,
  audio: e.audio,
  cover: e.cover ?? feed.cover,
  slug: e.slug,
});

const dateLabel = (iso: string) =>
  iso ? new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "";

function Cover({ src, title, color, className }: { src?: string; title: string; color: string; className: string }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" draggable={false} className={`${className} object-cover`} />
  ) : (
    <span className={`${className} grid place-items-center font-display font-bold text-white/90`} style={{ background: color }} aria-hidden>
      {title[0]}
    </span>
  );
}

function Equalizer() {
  return (
    <span aria-hidden className="flex h-3.5 items-end gap-[2px]">
      {[0, 0.25, 0.5].map((d) => (
        <span key={d} className="eq-bar block h-full w-[3px] rounded-sm" style={{ background: GREEN, animationDelay: `${d}s` }} />
      ))}
    </span>
  );
}

export default function Podcast({ params }: AppProps) {
  const shows = site.podcasts;
  const player = usePlayer();
  const { openApp } = useOS();
  const tap = useTapToOpen();

  const requested = typeof params?.show === "string" && shows.some((s) => s.id === params.show) ? (params.show as string) : shows[0]?.id;
  const [showId, setShowId] = useState(requested);
  const [feeds, setFeeds] = useState<Record<string, FeedState>>({});
  const [filter, setFilter] = useState<Filter>("all");
  const [newest, setNewest] = useState(true);
  const [query, setQuery] = useState("");
  const [saved, setSaved] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const handled = useRef("");

  useEffect(() => {
    try {
      setSaved(JSON.parse(localStorage.getItem(SAVED_KEY) ?? "[]"));
    } catch {
      /* ignore */
    }
  }, []);

  const toggleSaved = (id: string) =>
    setSaved((current) => {
      const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
      try {
        localStorage.setItem(SAVED_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });

  // Opened for a different show (from search, Explorer or the assistant).
  useEffect(() => {
    if (requested) setShowId(requested);
  }, [requested]);

  // Load the show's feed once.
  useEffect(() => {
    if (!showId || feeds[showId]) return;
    setFeeds((f) => ({ ...f, [showId]: { status: "loading", episodes: [] } }));
    fetch(`/api/podcast/${showId}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => setFeeds((f) => ({ ...f, [showId]: { status: "ok", cover: data.cover, episodes: data.episodes } })))
      .catch(() => setFeeds((f) => ({ ...f, [showId]: { status: "error", episodes: [] } })));
  }, [showId, feeds]);

  const show = shows.find((s) => s.id === showId);
  const feed = show ? feeds[show.id] : undefined;
  const all = feed?.episodes ?? [];
  const total = all.length;

  // "Play the latest episode" from the assistant or search.
  useEffect(() => {
    if (!show || !feed || feed.status !== "ok" || !params?.autoplay) return;
    const key = JSON.stringify(params);
    if (handled.current === key) return;
    handled.current = key;

    const wanted = String(params.episode ?? "latest").toLowerCase();
    const episode = wanted === "latest" ? all[0] : all.find((e) => e.title.toLowerCase().includes(wanted)) ?? all[0];
    if (episode) {
      setSelected(episode.id);
      player.play(toTrack(show, feed, episode), all.map((e) => toTrack(show, feed, e)));
    }
  }, [show, feed, params, all, player]);

  const numberOf = (e: Episode) => e.number ?? total - all.indexOf(e);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = all.filter((e) => !q || e.title.toLowerCase().includes(q) || e.description.toLowerCase().includes(q));
    if (filter === "saved") list = list.filter((e) => saved.includes(e.id));
    if (filter === "progress") list = list.filter((e) => player.progress(e.id) > 5);
    return newest ? list : [...list].reverse();
  }, [all, query, filter, saved, newest, player]);

  const playEpisode = (e: Episode) => {
    if (!show || !feed) return;
    setSelected(e.id);
    if (player.current?.id === e.id) return player.toggle();
    player.play(toTrack(show, feed, e), all.map((x) => toTrack(show, feed, x)));
  };

  const headerPlay = () => {
    if (!show || !feed) return;
    const here = player.current?.showId === show.id ? player.current : null;
    if (here) return player.toggle();
    const e = all.find((x) => player.progress(x.id) > 5) ?? all[0];
    if (e) playEpisode(e);
  };

  if (!show) {
    return <p className="p-8 text-sm text-fog/60">No podcasts yet. Add one in <code>data/site.ts</code> under <code>podcasts</code>.</p>;
  }

  const selectedEpisode = all.find((e) => e.id === selected) ?? all.find((e) => e.id === player.current?.id) ?? all[0];
  const playingHere = player.playing && player.current?.showId === show.id;
  const cur = player.current;

  return (
    <div className="flex h-full min-h-[460px] flex-col bg-black/75 text-white">
      {/* top bar */}
      <div className="flex shrink-0 items-center gap-2 p-2">
        <button
          type="button"
          aria-label="Home"
          onClick={() => {
            setFilter("all");
            setQuery("");
            setShowId(shows[0].id);
          }}
          className="grid size-11 shrink-0 place-items-center rounded-full bg-[#1f1f1f] outline-none hover:bg-[#2a2a2a] focus-visible:ring-2 focus-visible:ring-white"
        >
          <PiHouseBold className="size-5" />
        </button>
        <label className="relative flex-1">
          <PiMagnifyingGlassBold className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[#b3b3b3]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="What do you want to listen to?"
            aria-label="Search episodes"
            className="h-11 w-full rounded-full bg-[#1f1f1f] pl-12 pr-4 text-[14px] outline-none placeholder:text-[#b3b3b3] hover:bg-[#2a2a2a] focus:ring-2 focus:ring-white"
          />
        </label>
        <button
          type="button"
          aria-label={`About ${site.name}`}
          onClick={() => openApp("about")}
          className="size-11 shrink-0 overflow-hidden rounded-full outline-none ring-4 ring-[#1f1f1f] focus-visible:ring-white"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={site.avatar} alt="" className="size-full object-cover" />
        </button>
      </div>

      <div className="flex min-h-0 flex-1 gap-2 px-2">
        {/* library */}
        <aside className="flex w-[72px] shrink-0 flex-col overflow-hidden rounded-lg bg-[#121212] @2xl:w-56">
          <div className="flex items-center gap-2.5 px-4 py-3.5 text-[#b3b3b3]">
            <PiBooksBold className="size-6 shrink-0" />
            <span className="hidden text-[15px] font-bold @2xl:block">Your Library</span>
          </div>
          <ul className="scroll-thin min-h-0 flex-1 space-y-0.5 overflow-auto px-2 pb-2">
            {shows.map((s) => {
              const f = feeds[s.id];
              const active = s.id === show.id;
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => setShowId(s.id)}
                    aria-current={active}
                    className={`flex w-full items-center gap-3 rounded-md p-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-white ${active ? "bg-white/10" : "hover:bg-white/[0.07]"}`}
                  >
                    <Cover src={s.cover ?? f?.cover} title={s.title} color={s.color} className="size-12 shrink-0 rounded-md text-xl" />
                    <span className="hidden min-w-0 @2xl:block">
                      <span className="block truncate text-[14px] font-medium" style={active ? { color: GREEN } : undefined}>{s.title}</span>
                      <span className={`block truncate text-[12.5px] ${MUTED}`}>Podcast, {s.author}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* show page */}
        <main className="scroll-thin min-w-0 flex-1 overflow-auto rounded-lg bg-[#121212]">
          <header className="flex items-end gap-5 px-5 pb-5 pt-10" style={{ background: `linear-gradient(180deg, ${show.color} 0%, #121212 120%)` }}>
            <Cover src={show.cover ?? feed?.cover} title={show.title} color="#2a2a2a" className="hidden size-36 shrink-0 rounded-md text-5xl shadow-2xl @xl:grid @3xl:size-44" />
            <div className="min-w-0">
              <p className="text-sm font-medium">Podcast</p>
              <h1 className="mt-1 font-display text-[clamp(1.75rem,6cqw,4.5rem)] font-extrabold leading-[1.05] tracking-tight">{show.title}</h1>
              <p className="mt-3 line-clamp-2 text-sm text-white/80">{show.description}</p>
              <p className="mt-2 text-sm">
                <span className="font-bold">{show.author}</span>
                {feed?.status === "ok" && <span className="text-white/70">, {total} {total === 1 ? "episode" : "episodes"}</span>}
              </p>
            </div>
          </header>

          <div className="bg-[#121212]/60 px-5">
            {/* actions */}
            <div className="flex flex-wrap items-center gap-4 py-4">
              <button
                type="button"
                aria-label={playingHere ? "Pause" : "Play"}
                onClick={headerPlay}
                disabled={feed?.status !== "ok" || total === 0}
                className="grid size-14 place-items-center rounded-full text-black outline-none transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-white disabled:opacity-40"
                style={{ background: GREEN }}
              >
                {playingHere ? <PiPauseFill className="size-7" /> : <PiPlayFill className="size-7" />}
              </button>
              {show.spotifyUrl && (
                <a href={show.spotifyUrl} target="_blank" rel="noopener noreferrer" className="rounded-full border border-white/30 px-4 py-1.5 text-sm font-bold outline-none hover:border-white focus-visible:ring-2 focus-visible:ring-white">
                  Listen on Spotify
                </a>
              )}
              {show.appleUrl && (
                <a href={show.appleUrl} target="_blank" rel="noopener noreferrer" className="rounded-full border border-white/30 px-4 py-1.5 text-sm font-bold outline-none hover:border-white focus-visible:ring-2 focus-visible:ring-white">
                  Apple Podcasts
                </a>
              )}
              <button type="button" onClick={() => setNewest((n) => !n)} className={`ml-auto text-sm outline-none hover:text-white focus-visible:text-white ${MUTED}`}>
                {newest ? "Newest first" : "Oldest first"}
              </button>
            </div>

            {/* chips */}
            <div className="flex flex-wrap gap-2 pb-4">
              {(
                [
                  ["all", "All episodes"],
                  ["progress", "In progress"],
                  ["saved", "Saved"],
                ] as [Filter, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={filter === id}
                  onClick={() => setFilter(id)}
                  className={`rounded-full px-4 py-1.5 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-white ${filter === id ? "bg-white text-black" : "bg-white/10 hover:bg-white/15"}`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* list */}
            <div className="grid grid-cols-[2rem_1fr_3.5rem] gap-3 border-b border-white/10 px-3 pb-2 text-sm text-[#b3b3b3] @xl:grid-cols-[2rem_1fr_8rem_3.5rem]">
              <span className="text-center">#</span>
              <span>Title</span>
              <span className="hidden @xl:block">Released</span>
              <PiClockBold className="size-4 justify-self-end" aria-label="Length" />
            </div>

            {feed?.status === "loading" && (
              <ul aria-busy className="space-y-2 py-3">
                {[0, 1, 2, 3].map((n) => <li key={n} className="h-14 animate-pulse rounded-md bg-white/[0.06]" />)}
              </ul>
            )}

            {feed?.status === "error" && (
              <p className="py-10 text-center text-sm text-[#b3b3b3]">
                Couldn&apos;t load this show&apos;s feed. Check the <code>feedUrl</code> for &ldquo;{show.title}&rdquo; in <code>data/site.ts</code>.
              </p>
            )}

            {feed?.status === "ok" && (
              <ul className="pb-6">
                {rows.map((e) => {
                  const isCur = cur?.id === e.id;
                  const isSaved = saved.includes(e.id);
                  return (
                    <li key={e.id}>
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => (tap ? playEpisode(e) : setSelected(e.id))}
                        onDoubleClick={() => playEpisode(e)}
                        onKeyDown={(ev) => ev.key === "Enter" && playEpisode(e)}
                        className={`group grid cursor-default grid-cols-[2rem_1fr_3.5rem] items-center gap-3 rounded-md px-3 py-2 outline-none focus-visible:ring-2 focus-visible:ring-white @xl:grid-cols-[2rem_1fr_8rem_3.5rem] ${
                          selectedEpisode?.id === e.id ? "bg-white/[0.14]" : "hover:bg-white/10"
                        }`}
                      >
                        <span className="grid place-items-center text-[15px] tabular-nums text-[#b3b3b3]">
                          {isCur && player.playing ? (
                            <Equalizer />
                          ) : (
                            <>
                              <span className="group-hover:hidden" style={isCur ? { color: GREEN } : undefined}>{numberOf(e)}</span>
                              <button
                                type="button"
                                aria-label={`Play ${e.title}`}
                                onClick={(ev) => { ev.stopPropagation(); playEpisode(e); }}
                                className="hidden text-white group-hover:block"
                              >
                                <PiPlayFill className="size-4" />
                              </button>
                            </>
                          )}
                        </span>

                        <span className="flex min-w-0 items-center gap-3">
                          <Cover src={e.cover ?? feed.cover} title={show.title} color={show.color} className="size-11 shrink-0 rounded text-lg" />
                          <span className="min-w-0">
                            <span className="block truncate text-[15px] font-medium" style={isCur ? { color: GREEN } : undefined}>{e.title}</span>
                            <span className={`block truncate text-[13px] ${MUTED}`}>{e.description.split("\n")[0]}</span>
                          </span>
                        </span>

                        <span className={`hidden text-sm @xl:block ${MUTED}`}>{dateLabel(e.published)}</span>

                        <span className="flex items-center justify-end gap-2.5 text-sm tabular-nums text-[#b3b3b3]">
                          <button
                            type="button"
                            aria-label={isSaved ? "Remove from saved" : "Save episode"}
                            aria-pressed={isSaved}
                            onClick={(ev) => { ev.stopPropagation(); toggleSaved(e.id); }}
                            className={`${isSaved ? "" : "opacity-0 group-hover:opacity-100 focus-visible:opacity-100"} hover:text-white`}
                            style={isSaved ? { color: GREEN } : undefined}
                          >
                            {isSaved ? <PiCheckCircleFill className="size-[18px]" /> : <PiPlusCircleBold className="size-[18px]" />}
                          </button>
                          {e.duration ? formatTime(e.duration) : ""}
                        </span>
                      </div>
                    </li>
                  );
                })}
                {rows.length === 0 && <li className="py-10 text-center text-sm text-[#b3b3b3]">{total === 0 ? "No episodes yet." : "Nothing matches."}</li>}
              </ul>
            )}
          </div>
        </main>

        {/* now playing / episode details */}
        <aside className="scroll-thin hidden w-[300px] shrink-0 overflow-auto rounded-lg bg-[#121212] p-4 @4xl:block">
          {selectedEpisode ? (
            <>
              <p className="text-base font-bold">{cur?.id === selectedEpisode.id ? "Now playing" : show.title}</p>
              <Cover src={selectedEpisode.cover ?? feed?.cover} title={show.title} color={show.color} className="mt-4 aspect-square w-full rounded-lg text-7xl shadow-xl" />
              <h2 className="mt-4 text-xl font-bold leading-tight">{selectedEpisode.title}</h2>
              <p className={`mt-1 text-sm ${MUTED}`}>{show.title}, {dateLabel(selectedEpisode.published)}</p>
              <p className="mt-4 whitespace-pre-line text-[13.5px] leading-relaxed text-white/80">{selectedEpisode.description}</p>
              <a href={`/podcast/${show.id}/${selectedEpisode.slug}`} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold outline-none hover:underline focus-visible:ring-2 focus-visible:ring-white">
                Open episode page <PiArrowSquareOutBold className="size-4" />
              </a>
            </>
          ) : (
            <p className={`text-sm ${MUTED}`}>Pick an episode to see its notes here.</p>
          )}
        </aside>
      </div>

      {/* player bar */}
      <div className="grid shrink-0 grid-cols-[1fr_auto] items-center gap-3 px-3 py-2.5 @2xl:grid-cols-[1fr_minmax(320px,2fr)_1fr]">
        <div className="flex min-w-0 items-center gap-3">
          {cur ? (
            <>
              <Cover src={cur.cover} title={cur.show} color={show.color} className="size-14 shrink-0 rounded text-xl" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{cur.title}</p>
                <p className={`truncate text-xs ${MUTED}`}>{cur.show}</p>
              </div>
            </>
          ) : (
            <p className={`flex items-center gap-2 text-sm ${MUTED}`}><PiMicrophoneStageFill className="size-5" /> Pick an episode</p>
          )}
        </div>

        <div className="flex flex-col items-center gap-1.5">
          <div className="flex items-center gap-4">
            <button type="button" aria-label="Back 15 seconds" onClick={() => player.skip(-15)} disabled={!cur} className="text-[#b3b3b3] outline-none hover:text-white focus-visible:text-white disabled:opacity-40"><PiArrowCounterClockwiseBold className="size-5" /></button>
            <button type="button" aria-label="Previous" onClick={player.prev} disabled={!cur} className="text-[#b3b3b3] outline-none hover:text-white focus-visible:text-white disabled:opacity-40"><PiSkipBackFill className="size-5" /></button>
            <button type="button" aria-label={player.playing ? "Pause" : "Play"} onClick={player.toggle} disabled={!cur} className="grid size-9 place-items-center rounded-full bg-white text-black outline-none transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-white disabled:opacity-40">
              {player.playing ? <PiPauseFill className="size-5" /> : <PiPlayFill className="size-5" />}
            </button>
            <button type="button" aria-label="Next" onClick={player.next} disabled={!cur} className="text-[#b3b3b3] outline-none hover:text-white focus-visible:text-white disabled:opacity-40"><PiSkipForwardFill className="size-5" /></button>
            <button type="button" aria-label="Forward 30 seconds" onClick={() => player.skip(30)} disabled={!cur} className="text-[#b3b3b3] outline-none hover:text-white focus-visible:text-white disabled:opacity-40"><PiArrowClockwiseBold className="size-5" /></button>
          </div>
          <div className="hidden w-full items-center gap-2 text-[11px] tabular-nums text-[#b3b3b3] @2xl:flex">
            <span className="w-11 text-right">{formatTime(player.position)}</span>
            <input
              type="range"
              min={0}
              max={Math.max(player.duration, 1)}
              step={1}
              value={Math.min(player.position, player.duration || 0)}
              onChange={(e) => player.seek(Number(e.target.value))}
              disabled={!cur}
              aria-label="Seek"
              className="h-1 flex-1 cursor-pointer accent-[#1ed760]"
            />
            <span className="w-11">{formatTime(player.duration)}</span>
          </div>
        </div>

        <div className="hidden items-center justify-end gap-3 @2xl:flex">
          <button
            type="button"
            onClick={() => player.setRate(RATES[(RATES.indexOf(player.rate) + 1) % RATES.length])}
            aria-label={`Speed ${player.rate}x`}
            className="rounded-full border border-white/30 px-2.5 py-0.5 text-xs font-bold tabular-nums outline-none hover:border-white focus-visible:ring-2 focus-visible:ring-white"
          >
            {player.rate}x
          </button>
          <button type="button" aria-label={player.volume === 0 ? "Unmute" : "Mute"} onClick={() => player.setVolume(player.volume === 0 ? 1 : 0)} className="text-[#b3b3b3] outline-none hover:text-white focus-visible:text-white">
            {player.volume === 0 ? <PiSpeakerSlashBold className="size-5" /> : <PiSpeakerHighBold className="size-5" />}
          </button>
          <input type="range" min={0} max={1} step={0.05} value={player.volume} onChange={(e) => player.setVolume(Number(e.target.value))} aria-label="Volume" className="h-1 w-24 cursor-pointer accent-[#1ed760]" />
        </div>
      </div>
    </div>
  );
}
