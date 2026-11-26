import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SiteShell from "@/components/site/SiteShell";
import { site } from "@/data/site";
import { findShow, getShowFeed } from "@/lib/podcast";

export const revalidate = 900;

async function load(showId: string, slug: string) {
  const show = findShow(showId);
  const feed = show ? await getShowFeed(show) : null;
  const episode = feed?.episodes.find((e) => e.slug === slug);
  return show && feed && episode ? { show, feed, episode } : null;
}

export async function generateMetadata({ params }: { params: Promise<{ show: string; episode: string }> }): Promise<Metadata> {
  const { show, episode } = await params;
  const data = await load(show, episode);
  if (!data) return {};
  return {
    title: `${data.episode.title} | ${data.show.title}`,
    description: data.episode.description.slice(0, 160),
    openGraph: { title: data.episode.title, description: data.episode.description.slice(0, 160), images: [data.episode.cover ?? data.feed.cover ?? `${site.url}${site.avatar}`] },
  };
}

export default async function EpisodePage({ params }: { params: Promise<{ show: string; episode: string }> }) {
  const { show, episode } = await params;
  const data = await load(show, episode);
  if (!data) notFound();

  const minutes = data.episode.duration ? Math.round(data.episode.duration / 60) : 0;

  return (
    <SiteShell>
      <Link href="/" className="text-sm text-fog/60 hover:text-fog">Open the desktop</Link>
      <p className="mt-6 text-sm text-fog/55">
        {data.show.title}
        {data.episode.published && ` / ${new Date(data.episode.published).toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" })}`}
        {minutes > 0 && ` / ${minutes} min`}
      </p>
      <h1 className="mt-2 font-display text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">{data.episode.title}</h1>

      <audio controls preload="none" src={data.episode.audio} className="mt-8 w-full" />

      <div className="mt-4 flex flex-wrap gap-2 text-sm">
        {data.show.spotifyUrl && <a href={data.show.spotifyUrl} target="_blank" rel="noopener noreferrer" className="rounded-md border border-white/15 px-3 py-1.5 hover:bg-white/10">Listen on Spotify</a>}
        {data.show.appleUrl && <a href={data.show.appleUrl} target="_blank" rel="noopener noreferrer" className="rounded-md border border-white/15 px-3 py-1.5 hover:bg-white/10">Listen on Apple Podcasts</a>}
      </div>

      <div className="mt-8 space-y-4 whitespace-pre-line text-[17px] leading-[1.75] text-fog/85">{data.episode.description}</div>
    </SiteShell>
  );
}
