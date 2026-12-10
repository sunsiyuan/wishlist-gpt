import "server-only";

import { supabaseAdminFetch } from "../supabase/admin";
import type { BadgeStatus } from "./badge";

export type Launch = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  product_url: string;
  /** Set by us (e.g. a partner's affiliate link); the submit form can't. Null = product_url. */
  buy_url: string | null;
  shop_host: string;
  image_url: string;
  price: string;
  gift_for: string;
  description: string;
  email: string;
  badge_url: string | null;
  badge_status: BadgeStatus;
  badge_checked_at: string | null;
  hidden: boolean;
  created_at: string;
};

/** What public pages read — never the submitter's email. */
const PUBLIC_COLUMNS =
  "id,slug,name,brand,product_url,buy_url,shop_host,image_url,price,gift_for,description,badge_url,badge_status,badge_checked_at,created_at";
export type PublicLaunch = Omit<Launch, "email" | "hidden">;

async function select<T>(query: Record<string, string>): Promise<T[]> {
  const response = await supabaseAdminFetch(`/rest/v1/launches?${new URLSearchParams(query).toString()}`);
  if (!response.ok) throw new Error(`launches select failed: ${response.status}`);
  return (await response.json()) as T[];
}

export function listLaunches(limit = 300): Promise<PublicLaunch[]> {
  return select<PublicLaunch>({ select: PUBLIC_COLUMNS, hidden: "is.false", order: "created_at.desc", limit: String(limit) });
}

export async function getLaunchBySlug(slug: string): Promise<PublicLaunch | null> {
  const rows = await select<PublicLaunch>({ select: PUBLIC_COLUMNS, slug: `eq.${slug}`, hidden: "is.false" });
  return rows[0] ?? null;
}

export async function getLaunchByProductUrl(productUrl: string): Promise<PublicLaunch | null> {
  const rows = await select<PublicLaunch>({ select: PUBLIC_COLUMNS, product_url: `eq.${productUrl}` });
  return rows[0] ?? null;
}

export async function slugTaken(slug: string): Promise<boolean> {
  return (await select<{ id: string }>({ select: "id", slug: `eq.${slug}` })).length > 0;
}

export async function countLaunchesForHost(shopHost: string): Promise<number> {
  return (await select<{ id: string }>({ select: "id", shop_host: `eq.${shopHost}` })).length;
}

export async function insertLaunch(row: Omit<Launch, "hidden" | "created_at">): Promise<void> {
  const response = await supabaseAdminFetch("/rest/v1/launches", {
    method: "POST",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify(row),
  });
  if (!response.ok) throw new Error(`launches insert failed: ${response.status} ${await response.text()}`);
}

export async function setBadgeStatus(id: string, status: BadgeStatus): Promise<void> {
  const now = new Date().toISOString();
  const response = await supabaseAdminFetch(`/rest/v1/launches?id=eq.${id}`, {
    method: "PATCH",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({ badge_status: status, badge_checked_at: now, updated_at: now }),
  });
  if (!response.ok) throw new Error(`launches update failed: ${response.status}`);
}
