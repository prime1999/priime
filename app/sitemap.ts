import type { MetadataRoute } from "next";
import { site } from "@/data/site";
import { getAllPosts } from "@/lib/writing";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return [
    { url: site.url, changeFrequency: "monthly" },
    { url: `${site.url}/webinar`, changeFrequency: "monthly" },
    { url: `${site.url}/writing`, changeFrequency: "weekly" },
    ...(await getAllPosts()).map((p) => ({ url: `${site.url}/writing/${p.slug}`, lastModified: p.date })),
  ];
}
