import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Markdown from "@/components/site/Markdown";
import SiteShell from "@/components/site/SiteShell";
import { site } from "@/data/site";
import { formatPostDate, getAllPosts, getPost } from "@/lib/writing";

export const revalidate = 600;

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  const url = `${site.url}/writing/${post.slug}`;
  return {
    title: `${post.title} | ${site.name}`,
    description: post.summary,
    alternates: { canonical: url },
    openGraph: { title: post.title, description: post.summary, url, type: "article", publishedTime: post.date, images: [`${site.url}${site.avatar}`] },
    twitter: { card: "summary", title: post.title, description: post.summary },
  };
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const post = getPost((await params).slug);
  if (!post) notFound();

  return (
    <SiteShell>
      <article>
        <Link href="/writing" className="text-sm text-fog/60 hover:text-fog">Back to Writing</Link>
        <p className="mt-6 text-sm text-fog/55">
          {formatPostDate(post.date)} <span className="mx-1.5">/</span> {post.type === "blog" ? "Blog" : "Article"} <span className="mx-1.5">/</span> {post.readingMinutes} min read
        </p>
        <h1 className="mt-2 font-display text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">{post.title}</h1>
        <p className="mt-4 text-lg text-fog/70">{post.summary}</p>
        <Markdown className="mt-8 text-[17px]">{post.content}</Markdown>
      </article>
    </SiteShell>
  );
}
