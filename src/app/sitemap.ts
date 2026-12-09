import type { MetadataRoute } from "next";
import { GUIDES } from "../content/guides";
import { PICKS_PAGES } from "../content/picks";
import { getSiteUrl } from "../lib/siteUrl";

// Gift pages (/s/<id>) are personal and noindex; they are deliberately absent.
export default function sitemap(): MetadataRoute.Sitemap {
  const site = getSiteUrl();
  return [
    { url: `${site}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${site}/faq`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${site}/guides`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${site}/compare/gift-list-apps`, changeFrequency: "monthly", priority: 0.8 },
    ...GUIDES.map((guide) => ({
      url: `${site}/guides/${guide.slug}`,
      lastModified: guide.updated,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    { url: `${site}/gifts`, changeFrequency: "weekly", priority: 0.8 },
    ...PICKS_PAGES.map((page) => ({
      url: `${site}/gifts/${page.slug}`,
      lastModified: page.updated,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    { url: `${site}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${site}/terms`, changeFrequency: "yearly", priority: 0.2 },
  ];
}
