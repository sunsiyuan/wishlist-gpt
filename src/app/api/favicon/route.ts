import type { NextRequest } from "next/server";

// Merchant favicon proxy: the ChatGPT widget's CSP allows only our own origin (plus image
// storage), so logos are fetched from Google's favicon service here and served from our domain.
const DOMAIN_RE = /^(?=.{1,253}$)([a-z0-9-]{1,63}\.)+[a-z]{2,63}$/i;

export async function GET(request: NextRequest) {
  const domain = (request.nextUrl.searchParams.get("domain") || "").trim().toLowerCase();
  if (!DOMAIN_RE.test(domain)) {
    return new Response("Bad domain", { status: 400 });
  }
  let upstream: Response;
  try {
    upstream = await fetch(`https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`, {
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
  const contentType = upstream.headers.get("content-type") || "";
  if (!upstream.ok || !contentType.startsWith("image/")) {
    return new Response("Not found", { status: 404 });
  }
  return new Response(await upstream.arrayBuffer(), {
    headers: {
      "content-type": contentType,
      "cache-control": "public, max-age=604800, s-maxage=2592000, stale-while-revalidate=86400",
    },
  });
}
