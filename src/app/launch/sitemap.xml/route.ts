import { launchUrl } from "../../../lib/launch";
import { listLaunches } from "../../../server/launch/store";

export const revalidate = 3600;

// Served as launch.wishlistgpt.com/sitemap.xml. Only badge-verified products are indexable.
export async function GET() {
  const launches = (await listLaunches(1000)).filter((launch) => launch.badge_status === "dofollow");
  const urls = [
    `<url><loc>${launchUrl("/")}</loc><changefreq>daily</changefreq></url>`,
    `<url><loc>${launchUrl("/submit")}</loc></url>`,
    ...launches.map((launch) => `<url><loc>${launchUrl(`/p/${launch.slug}`)}</loc><lastmod>${launch.created_at.slice(0, 10)}</lastmod></url>`),
  ];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`, {
    headers: { "content-type": "application/xml; charset=utf-8" },
  });
}
