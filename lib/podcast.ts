import { XMLParser } from "fast-xml-parser";
import { site, type PodcastShow } from "@/data/site";

export interface Episode {
  id: string;
  slug: string;
  title: string;
  /** Plain-text show notes. */
  description: string;
  published: string;
  /** Seconds, 0 if the feed doesn't say. */
  duration: number;
  audio: string;
  cover?: string;
  number?: number;
  season?: number;
  link?: string;
}

export interface ShowFeed {
  show: PodcastShow;
  cover?: string;
  episodes: Episode[];
}

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@_", textNodeName: "#text" });

const list = <T,>(value: T | T[] | undefined): T[] => (value === undefined ? [] : Array.isArray(value) ? value : [value]);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const text = (value: any): string => (value && typeof value === "object" ? String(value["#text"] ?? "") : String(value ?? ""));

export function htmlToText(html: string) {
  return html
    .replace(/<br\s*\/?>|<\/p>|<\/li>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function duration(value: string) {
  if (!value) return 0;
  if (value.includes(":")) return value.split(":").reduce((total, part) => total * 60 + Number(part || 0), 0);
  return Number(value) || 0;
}

const slugify = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "episode";

export function findShow(id: string): PodcastShow | undefined {
  return site.podcasts.find((s) => s.id === id);
}

/** Reads a show's RSS feed. Cached for 15 minutes, so new episodes appear on their own. */
export async function getShowFeed(show: PodcastShow): Promise<ShowFeed | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);

  try {
    const res = await fetch(show.feedUrl, {
      next: { revalidate: 900 },
      headers: { "User-Agent": "priime-portfolio/1.0 (+podcast reader)" },
      signal: controller.signal,
    });
    if (!res.ok) return null;

    const xml = parser.parse(await res.text());
    const channel = xml?.rss?.channel;
    if (!channel) return null;

    const used = new Set<string>();
    const episodes: Episode[] = list(channel.item)
      .map((item): Episode | null => {
        const audio = item.enclosure?.["@_url"];
        if (!audio) return null;

        let slug = slugify(text(item.title));
        while (used.has(slug)) slug += "-2";
        used.add(slug);

        return {
          id: text(item.guid) || audio,
          slug,
          title: text(item.title),
          description: htmlToText(text(item["content:encoded"]) || text(item.description) || text(item["itunes:summary"])),
          published: item.pubDate ? new Date(text(item.pubDate)).toISOString() : "",
          duration: duration(text(item["itunes:duration"])),
          audio: String(audio),
          cover: item["itunes:image"]?.["@_href"],
          number: item["itunes:episode"] ? Number(text(item["itunes:episode"])) : undefined,
          season: item["itunes:season"] ? Number(text(item["itunes:season"])) : undefined,
          link: item.link ? text(item.link) : undefined,
        };
      })
      .filter((e): e is Episode => !!e)
      .sort((a, b) => b.published.localeCompare(a.published));

    return {
      show,
      cover: show.cover ?? channel["itunes:image"]?.["@_href"] ?? channel.image?.url,
      episodes,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
