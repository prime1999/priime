import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import SiteShell from "@/components/site/SiteShell";
import { site } from "@/data/site";
import { formatPostDate, getAllPosts } from "@/lib/writing";

export const metadata: Metadata = { title: `Writing | ${site.name}`, description: "Blog posts and articles." };

const FILTERS = [
  { id: "all", label: "All" },
  { id: "blog", label: "Blog" },
  { id: "article", label: "Articles" },
];

async function WritingContent({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type = "all" } = await searchParams;
  const posts = (await getAllPosts()).filter((p) => type === "all" || p.type === type);

  return (
    <>
      <h1 className="font-display text-4xl font-semibold tracking-tight">Writing</h1>
      <p className="mt-2 text-fog/70">Blog posts and articles from {site.name}.</p>

      <div className="mt-6 flex gap-2" role="tablist">
        {FILTERS.map((f) => (
          <Link
            key={f.id}
            href={f.id === "all" ? "/writing" : `/writing?type=${f.id}`}
            className={`rounded-full border px-4 py-1.5 text-sm ${type === f.id ? "border-sun bg-sun/15" : "border-white/15 hover:bg-white/10"}`}
          >
            {f.label}
          </Link>
        ))}
      </div>

      <ul className="mt-8 divide-y divide-white/10">
        {posts.map((p) => (
          <li key={p.slug}>
            <Link href={`/writing/${p.slug}`} className="block py-6 hover:bg-white/[0.03]">
              <p className="text-sm text-fog/55">
                {formatPostDate(p.date)} <span className="mx-1.5">/</span> {p.type === "blog" ? "Blog" : "Article"} <span className="mx-1.5">/</span> {p.readingMinutes} min read
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-tight">{p.title}</h2>
              <p className="mt-2 text-fog/70">{p.summary}</p>
            </Link>
          </li>
        ))}
        {posts.length === 0 && <li className="py-10 text-fog/55">Nothing here yet.</li>}
      </ul>

      <p className="mt-6 text-sm text-fog/50">
        <a href="/writing/rss.xml" className="underline underline-offset-4">RSS feed</a>
      </p>
    </>
  );
}

export default function WritingPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  return (
    <SiteShell>
      <Suspense fallback={<div aria-busy="true"><h1 className="font-display text-4xl font-semibold tracking-tight">Writing</h1><p className="mt-2 text-fog/70">Loading posts...</p></div>}>
        <WritingContent searchParams={searchParams} />
      </Suspense>
    </SiteShell>
  );
}
