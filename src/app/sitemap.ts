import type { MetadataRoute } from "next";
import { env } from "@/lib/env";
import { fetchRoadmapItems } from "@/lib/queries";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = env.siteUrl;
  const staticEntries: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: "daily", priority: 1.0 },
    { url: `${base}/changelog`, changeFrequency: "weekly", priority: 0.8 },
  ];

  const items = await fetchRoadmapItems();
  const itemEntries: MetadataRoute.Sitemap = items.map((item) => ({
    url: `${base}/item/${item.slug}`,
    lastModified: item.updated_at,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [...staticEntries, ...itemEntries];
}
