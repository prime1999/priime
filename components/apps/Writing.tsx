"use client";

import { useEffect, useState } from "react";
import { PiArrowLeftBold, PiArrowSquareOutBold, PiCheckBold, PiLinkBold } from "react-icons/pi";
import Markdown from "@/components/site/Markdown";
import NewsletterForm from "@/components/site/NewsletterForm";
import { useTapToOpen } from "@/lib/hooks";
import type { Post, PostSummary } from "@/lib/writing";
import type { AppProps } from "./ui";

type Filter = "all" | "blog" | "article";

const date = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

/** A reader: the list of posts on the left, the article on the right. */
export default function Writing({ params }: AppProps) {
  const requested = typeof params?.slug === "string" ? params.slug : null;
  const [posts, setPosts] = useState<PostSummary[] | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [slug, setSlug] = useState<string | null>(requested);
  const [post, setPost] = useState<Post | null>(null);
  const [reading, setReading] = useState(Boolean(requested));
  const [copied, setCopied] = useState(false);
  const tap = useTapToOpen();

  useEffect(() => {
    fetch("/api/writing")
      .then((r) => r.json())
      .then((d) => setPosts(d.posts))
      .catch(() => setPosts([]));
  }, []);

  useEffect(() => {
    if (requested) {
      setSlug(requested);
      setReading(true);
    }
  }, [requested]);

  // On wide windows the first post opens by itself.
  useEffect(() => {
    if (!slug && posts?.length && !tap) setSlug(posts[0].slug);
  }, [posts, slug, tap]);

  useEffect(() => {
    if (!slug) return setPost(null);
    setPost(null);
    fetch(`/api/writing/${slug}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => setPost(d.post))
      .catch(() => setPost(null));
  }, [slug]);

  const visible = (posts ?? []).filter((p) => filter === "all" || p.type === filter);

  const copyLink = async () => {
    if (!post) return;
    try {
      await navigator.clipboard.writeText(`${location.origin}/writing/${post.slug}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="flex h-full min-h-[420px]">
      {/* list */}
      <aside className={`${reading ? "hidden" : "flex"} w-full shrink-0 flex-col border-white/[0.07] @xl:flex @xl:w-72 @xl:border-r`}>
        <div className="flex gap-1.5 border-b border-white/[0.07] p-3">
          {(
            [
              ["all", "All"],
              ["blog", "Blog"],
              ["article", "Articles"],
            ] as [Filter, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
              className={`rounded-full px-3.5 py-1 text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-sun ${filter === id ? "bg-sun font-semibold text-[#1a1300]" : "bg-white/10 hover:bg-white/15"}`}
            >
              {label}
            </button>
          ))}
        </div>

        <ul className="scroll-thin min-h-0 flex-1 overflow-auto">
          {posts === null && [0, 1, 2].map((n) => <li key={n} className="m-3 h-16 animate-pulse rounded-md bg-white/[0.06]" />)}
          {visible.map((p) => (
            <li key={p.slug}>
              <button
                type="button"
                onClick={() => {
                  setSlug(p.slug);
                  setReading(true);
                }}
                className={`w-full border-b border-white/[0.05] px-4 py-3.5 text-left outline-none focus-visible:bg-white/10 ${slug === p.slug ? "bg-sun/15" : "hover:bg-white/[0.06]"}`}
              >
                <span className="block text-xs text-fog/50">{date(p.date)}, {p.type === "blog" ? "Blog" : "Article"}</span>
                <span className="mt-0.5 block text-[15px] font-medium leading-snug">{p.title}</span>
              </button>
            </li>
          ))}
          {posts && visible.length === 0 && <li className="p-6 text-center text-sm text-fog/50">Nothing here yet.</li>}
        </ul>
      </aside>

      {/* reader */}
      <section className={`${reading ? "block" : "hidden"} scroll-thin min-w-0 flex-1 overflow-auto @xl:block`}>
        {post ? (
          <article className="mx-auto max-w-[68ch] px-5 py-6 @xl:px-8">
            <button type="button" onClick={() => setReading(false)} className="mb-4 inline-flex items-center gap-1.5 text-sm text-fog/60 hover:text-fog @xl:hidden">
              <PiArrowLeftBold className="size-4" /> All posts
            </button>
            <p className="text-sm text-fog/55">{date(post.date)}, {post.type === "blog" ? "Blog" : "Article"}, {post.readingMinutes} min read</p>
            <h1 className="mt-1.5 font-display text-3xl font-semibold leading-[1.1] tracking-tight">{post.title}</h1>
            <div className="mt-4 flex gap-2 text-[13px]">
              <a href={`/writing/${post.slug}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-md border border-white/15 px-3 py-1.5 hover:bg-white/10">
                <PiArrowSquareOutBold className="size-4" /> Full page
              </a>
              <button type="button" onClick={copyLink} className="inline-flex items-center gap-1.5 rounded-md border border-white/15 px-3 py-1.5 hover:bg-white/10">
                {copied ? <PiCheckBold className="size-4" /> : <PiLinkBold className="size-4" />} {copied ? "Copied" : "Copy link"}
              </button>
            </div>
            <Markdown className="mt-5 text-[15.5px]">{post.content}</Markdown>
            <div className="mt-10 rounded-xl border border-white/10 bg-white/[0.04] p-5">
              <NewsletterForm />
            </div>
          </article>
        ) : (
          <p className="grid h-full min-h-[240px] place-items-center p-8 text-sm text-fog/50">{slug ? "Loading..." : "Pick a post to read it."}</p>
        )}
      </section>
    </div>
  );
}
