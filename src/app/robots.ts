import type { MetadataRoute } from "next";
import { getSiteUrl } from "../lib/siteUrl";

// Gift pages (/s/) stay crawlable on purpose: a giver's AI assistant must be able to read the
// link it is handed. They carry noindex instead.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/app", "/api/", "/login", "/oauth/", "/onboarding", "/auth/"] }],
    sitemap: `${getSiteUrl()}/sitemap.xml`,
  };
}
