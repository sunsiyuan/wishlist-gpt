import "server-only";

import { BADGE_LINK_HOSTS } from "../../lib/launch";
import { toSafeRemoteUrl } from "../items/imageIngest";

export type BadgeStatus = "dofollow" | "nofollow" | "missing";

const PAGE_USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36";
const MAX_HTML_BYTES = 3 * 1024 * 1024;
const RANK: Record<BadgeStatus, number> = { missing: 0, nofollow: 1, dofollow: 2 };

export function bareHost(hostname: string): string {
  return hostname.toLowerCase().replace(/^www\./, "");
}

/** Fetch a page as a browser would; null when it can't be reached. */
export async function fetchPage(url: URL, timeoutMs = 8000): Promise<{ status: number; html: string } | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      redirect: "follow",
      signal: controller.signal,
      headers: { "user-agent": PAGE_USER_AGENT, accept: "text/html" },
    });
    const html = (await response.text()).slice(0, MAX_HTML_BYTES);
    return { status: response.status, html };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

function attr(tag: string, name: string): string | null {
  const match = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
  return match ? (match[1] ?? match[2] ?? match[3] ?? "") : null;
}

/** The best link to us on one page: dofollow beats nofollow beats none. */
export function badgeStatusInHtml(html: string, pageUrl: URL): BadgeStatus {
  const robots = html.match(/<meta[^>]+name\s*=\s*["']robots["'][^>]*>/i);
  const pageNofollow = !!robots && /nofollow/i.test(attr(robots[0], "content") ?? "");
  let best: BadgeStatus = "missing";
  for (const [tag] of html.matchAll(/<a\s[^>]*>/gi)) {
    const href = attr(tag, "href");
    if (!href) continue;
    let host: string;
    try {
      host = new URL(href, pageUrl).hostname.toLowerCase();
    } catch {
      continue;
    }
    if (!BADGE_LINK_HOSTS.includes(host)) continue;
    const rel = (attr(tag, "rel") ?? "").toLowerCase();
    const status: BadgeStatus = pageNofollow || /nofollow|ugc|sponsored/.test(rel) ? "nofollow" : "dofollow";
    if (RANK[status] > RANK[best]) best = status;
  }
  return best;
}

/**
 * Look for the badge on the shop's own site: the page they named (same shop host only) and the
 * shop's homepage. Null when none of the pages could be fetched — callers keep the old status.
 */
export async function checkBadge(params: { productUrl: string; badgeUrl: string | null }): Promise<BadgeStatus | null> {
  const product = new URL(params.productUrl);
  const candidates: URL[] = [];
  if (params.badgeUrl) {
    const named = toSafeRemoteUrl(params.badgeUrl);
    if (named && bareHost(named.hostname) === bareHost(product.hostname)) candidates.push(named);
  }
  candidates.push(new URL("/", product.origin));

  let best: BadgeStatus | null = null;
  for (const url of candidates) {
    const page = await fetchPage(url);
    if (!page || page.status >= 400) continue;
    const status = badgeStatusInHtml(page.html, url);
    if (best === null || RANK[status] > RANK[best]) best = status;
    if (best === "dofollow") break;
  }
  return best;
}
