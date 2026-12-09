import { launchUrl } from "../../../lib/launch";

// Served as launch.wishlistgpt.com/robots.txt (middleware.ts).
export function GET() {
  return new Response(`User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${launchUrl("/sitemap.xml")}\n`, {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
