import { site } from "@/data/site";
import { getAllPosts } from "@/lib/writing";

export const revalidate = 600;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function GET() {
  const items = getAllPosts()
    .slice(0, 30)
    .map(
      (p) => `<item><title>${esc(p.title)}</title><link>${site.url}/writing/${p.slug}</link><guid isPermaLink="true">${site.url}/writing/${p.slug}</guid><pubDate>${new Date(`${p.date}T09:00:00Z`).toUTCString()}</pubDate><description>${esc(p.summary)}</description></item>`,
    )
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${esc(site.name)}: Writing</title><link>${site.url}/writing</link><description>${esc(site.tagline)}</description>${items}</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
