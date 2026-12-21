import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Desktop from "@/components/os/Desktop";
import { site } from "@/data/site";
import { getAllPosts, getPost } from "@/lib/writing";

export async function generateStaticParams() {
  return (await getAllPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return {};
  const url = `${site.url}/read/${post.slug}`;
  return {
    title: `${post.title} | ${site.name}`,
    description: post.summary,
    // The full page at /writing/post-name is the main address for search engines.
    alternates: { canonical: `${site.url}/writing/${post.slug}` },
    openGraph: { title: post.title, description: post.summary, url, type: "article", publishedTime: post.date, images: [`${site.url}${site.avatar}`] },
    twitter: { card: "summary", title: post.title, description: post.summary },
  };
}

/** The shareable link used in the newsletter: the desktop with the article open in a sheet from the bottom. */
export default async function ReadPage({ params }: { params: Promise<{ slug: string }> }) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  return <Desktop skipIntro article={post} />;
}
