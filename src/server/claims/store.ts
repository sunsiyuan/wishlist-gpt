import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { supabaseAdminFetch } from "../supabase/admin";

export type ClaimRecord = {
  id: string;
  item_id: string;
  claimer_name: string | null;
  claimer_key_hash: string;
  created_at: string;
};

const CLAIM_SELECT = "id,item_id,claimer_name,claimer_key_hash,created_at";

/** A fresh giver secret (kept in the giver's cookie); only its hash is stored. */
export function newClaimerKey(): string {
  return randomBytes(24).toString("base64url");
}

export function hashClaimerKey(key: string): string {
  return createHash("sha256").update(key).digest("hex");
}

/** Signed-in givers (via MCP) are identified by account instead of a cookie. */
export function userClaimerKey(userId: string): string {
  return `user:${userId}`;
}

export async function getActiveClaims(itemIds: string[]): Promise<Map<string, ClaimRecord>> {
  if (itemIds.length === 0) return new Map();
  const search = new URLSearchParams({
    item_id: `in.(${itemIds.join(",")})`,
    released_at: "is.null",
    select: CLAIM_SELECT,
  });
  const response = await supabaseAdminFetch(`/rest/v1/claims?${search.toString()}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch claims: ${response.status}`);
  }
  const claims = (await response.json()) as ClaimRecord[];
  return new Map(claims.map((claim) => [claim.item_id, claim]));
}

/** Returns false when someone else already holds the item. */
export async function claimItem(params: {
  itemId: string;
  claimerName: string | null;
  claimerKeyHash: string;
  claimerUserId?: string | null;
}): Promise<boolean> {
  const response = await supabaseAdminFetch("/rest/v1/claims", {
    method: "POST",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({
      item_id: params.itemId,
      claimer_name: params.claimerName,
      claimer_key_hash: params.claimerKeyHash,
      claimer_user_id: params.claimerUserId ?? null,
    }),
  });
  if (response.status === 409) {
    return false;
  }
  if (!response.ok) {
    throw new Error(`Failed to claim item: ${response.status}`);
  }
  return true;
}

/** Undo a claim — only by whoever made it. Returns false if there was nothing of theirs to undo. */
export async function releaseClaim(params: { itemId: string; claimerKeyHash: string }): Promise<boolean> {
  const search = new URLSearchParams({
    item_id: `eq.${params.itemId}`,
    claimer_key_hash: `eq.${params.claimerKeyHash}`,
    released_at: "is.null",
    select: "id",
  });
  const response = await supabaseAdminFetch(`/rest/v1/claims?${search.toString()}`, {
    method: "PATCH",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({ released_at: new Date().toISOString() }),
  });
  if (!response.ok) {
    throw new Error(`Failed to release claim: ${response.status}`);
  }
  return ((await response.json()) as unknown[]).length > 0;
}

/** Cookie holding an anonymous giver's secret, so they can undo their own claims. */
export const GIVER_COOKIE = "wl_giver";

/**
 * This giver's still-active claims on items the list owner has since removed — so the giver can be
 * told before buying something that's no longer wanted. (The owner never sees claims either way.)
 */
export async function getClaimsOnRemovedItems(params: {
  listId: string;
  claimerKeyHash: string;
}): Promise<{ item_id: string; title: string | null }[]> {
  const search = new URLSearchParams({
    claimer_key_hash: `eq.${params.claimerKeyHash}`,
    released_at: "is.null",
    select: "item_id,items!inner(title,list_id,deleted_at)",
    "items.list_id": `eq.${params.listId}`,
    "items.deleted_at": "not.is.null",
  });
  const response = await supabaseAdminFetch(`/rest/v1/claims?${search.toString()}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch claims on removed items: ${response.status}`);
  }
  const rows = (await response.json()) as { item_id: string; items: { title: string | null } }[];
  return rows.map((row) => ({ item_id: row.item_id, title: row.items?.title ?? null }));
}
