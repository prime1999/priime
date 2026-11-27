import fs from "node:fs";
import path from "node:path";
import { cacheLife } from "next/cache";

/**
 * Posts are Markdown files in /content/writing. Each starts with a small header:
 *
 *   ---
 *   title: My post
 *   type: blog            (blog or article)
 *   date: 2026-11-03      (a future date keeps it hidden until that day)
 *   summary: One sentence.
 *   tags: one, two
 *   draft: true           (optional: hides it completely)
 *   ---
 */
export type PostType = "blog" | "article";

export interface PostSummary {
  slug: string;
  title: string;
  type: PostType;
  date: string;
  summary: string;
  tags: string[];
  readingMinutes: number;
}

export interface Post extends PostSummary {
  content: string;
}

const DIR = path.join(process.cwd(), "content", "writing");

function parse(raw: string) {
  const match = raw.match(/^---\s*\n([\s\S]*?)\n---\s*\n?([\s\S]*)$/);
  const meta: Record<string, string> = {};
  let body = raw;
  if (match) {
    for (const line of match[1].split("\n")) {
      const i = line.indexOf(":");
      if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    }
    body = match[2];
  }
  return { meta, body: body.trim() };
}

function load(file: string): Post | null {
  try {
    const raw = fs.readFileSync(path.join(DIR, file), "utf8");
    const { meta, body } = parse(raw);
    if (!meta.title || !meta.date || meta.draft === "true") return null;

    const words = body.split(/\s+/).filter(Boolean).length;
    return {
      slug: file.replace(/\.md$/, ""),
      title: meta.title,
      type: meta.type === "article" ? "article" : "blog",
      date: meta.date,
      summary: meta.summary ?? "",
      tags: (meta.tags ?? "").split(",").map((t) => t.trim()).filter(Boolean),
      readingMinutes: Math.max(1, Math.round(words / 220)),
      content: body,
    };
  } catch {
    return null;
  }
}

/** Published posts, newest first. Posts dated in the future are hidden until their day. */
export async function getAllPosts(): Promise<Post[]> {
  "use cache";
  cacheLife({ revalidate: 600 });

  let files: string[] = [];
  try {
    files = fs.readdirSync(DIR).filter((f) => f.endsWith(".md"));
  } catch {
    return [];
  }
  const today = new Date().toISOString().slice(0, 10);
  return files
    .map(load)
    .filter((p): p is Post => !!p && p.date <= today)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export async function getPost(slug: string): Promise<Post | null> {
  return (await getAllPosts()).find((p) => p.slug === slug) ?? null;
}

export function toSummary(post: Post): PostSummary {
  const { content: _content, ...rest } = post;
  void _content;
  return rest;
}

export const formatPostDate = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" });
