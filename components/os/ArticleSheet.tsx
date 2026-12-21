"use client";

import { useEffect, useRef, useState } from "react";
import { PiArrowSquareOutBold, PiArticleBold, PiCheckBold, PiLinkBold, PiXBold } from "react-icons/pi";
import Markdown from "@/components/site/Markdown";
import NewsletterForm from "@/components/site/NewsletterForm";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { TASKBAR_H } from "@/lib/app-meta";
import type { Post } from "@/lib/writing";

const formatDate = (d: string) =>
  new Date(`${d}T00:00:00`).toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" });

/**
 * An article in its own sheet: it slides up from the bottom of the screen and fills about 80% of it,
 * with the desktop still visible above. This is what the link in the newsletter opens (/read/post-name).
 * Close it with the X, Esc, a tap outside it, or a swipe down on the handle.
 */
export default function ArticleSheet({ post }: { post: Post }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const startY = useRef<number | null>(null);

  // Mount closed, then open on the next frame so the slide-up actually plays.
  useEffect(() => {
    const frame = requestAnimationFrame(() => setOpen(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${location.origin}/read/${post.slug}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* ignore */
    }
  };

  return (
    <>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="bottom"
          showCloseButton={false}
          // Inline on purpose: the stock bottom sheet styles itself with data-attribute classes that
          // win over normal ones, so position and size are set here (see MobileWindow for the same note).
          style={{
            top: "auto",
            bottom: 0,
            left: 0,
            right: 0,
            marginInline: "auto",
            height: "80dvh",
            maxHeight: "none",
            width: "min(100%, 880px)",
          }}
          className="article-sheet gap-0 border-0 bg-transparent p-0 shadow-none"
        >
          <SheetTitle className="sr-only">{post.title}</SheetTitle>
          <SheetDescription className="sr-only">{post.summary}</SheetDescription>

          <div className="mica mica-strong flex h-full flex-col overflow-hidden rounded-t-2xl">
            {/* handle and controls */}
            <div
              className="shrink-0 touch-none border-b border-white/[0.07]"
              onPointerDown={(e) => (startY.current = e.clientY)}
              onPointerUp={(e) => {
                if (startY.current !== null && e.clientY - startY.current > 70) setOpen(false);
                startY.current = null;
              }}
            >
              <span aria-hidden className="mx-auto mt-2 block h-1 w-10 rounded-full bg-white/30" />
              <div className="flex h-12 items-center gap-2 pl-4">
                <span className="truncate text-sm font-medium text-fog/70">Article</span>
                <div className="ml-auto flex items-center gap-1.5 pr-1">
                  <button
                    type="button"
                    onClick={copyLink}
                    className="btn-3d btn-3d--glass btn-3d--sm inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px]"
                  >
                    {copied ? <PiCheckBold className="size-4" /> : <PiLinkBold className="size-4" />} {copied ? "Copied" : "Copy link"}
                  </button>
                  <a
                    href={`/writing/${post.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-3d btn-3d--glass btn-3d--sm hidden items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] sm:inline-flex"
                  >
                    <PiArrowSquareOutBold className="size-4" /> Full page
                  </a>
                  <SheetClose
                    render={<button type="button" aria-label="Close article" className="grid size-10 place-items-center rounded-md hover:bg-white/10" />}
                  >
                    <PiXBold className="size-4" />
                  </SheetClose>
                </div>
              </div>
            </div>

            {/* the article */}
            <div className="scroll-thin min-h-0 flex-1 select-text overflow-auto bg-[rgb(6_18_24/0.28)]">
              <article className="mx-auto max-w-[68ch] px-5 py-7 sm:px-8">
                <p className="text-sm text-fog/55">
                  {formatDate(post.date)} <span className="mx-1.5">/</span> {post.type === "blog" ? "Blog" : "Article"} <span className="mx-1.5">/</span> {post.readingMinutes} min read
                </p>
                <h1 className="mt-2 font-display text-3xl font-semibold leading-[1.1] tracking-tight sm:text-4xl">{post.title}</h1>
                <p className="mt-4 text-lg text-fog/70">{post.summary}</p>
                <Markdown className="mt-6 text-[16px]">{post.content}</Markdown>
                <div className="mt-10 rounded-xl border border-white/10 bg-white/[0.04] p-5">
                  <NewsletterForm />
                </div>
              </article>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* After closing, a small way back in, above the taskbar. */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          style={{ bottom: TASKBAR_H + 12 }}
          className="btn-3d btn-3d--glass btn-3d--sm fixed left-1/2 z-40 inline-flex max-w-[calc(100vw-24px)] -translate-x-1/2 items-center gap-2 rounded-full px-4 py-2 text-[13px]"
        >
          <PiArticleBold className="size-4 shrink-0" />
          <span className="truncate">Read: {post.title}</span>
        </button>
      )}
    </>
  );
}
