import type { MetadataRoute } from "next";
import { site } from "@/data/site";
import { getAllPosts } from "@/lib/writing";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url, changeFrequency: "monthly" },
    { url: `${site.url}/writing`, changeFrequency: "weekly" },
    ...getAllPosts().map((p) => ({ url: `${site.url}/writing/${p.slug}`, lastModified: p.date })),
  ];
}
