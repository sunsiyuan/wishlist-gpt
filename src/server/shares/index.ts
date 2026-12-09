import { supabaseAdminFetch } from "../supabase/admin";

export type ShareRecord = {
  id: string;
  user_id: string;
  list_id: string;
  created_at: string;
  revoked_at: string | null;
};

const SHARE_SELECT = "id,user_id,list_id,created_at,revoked_at";

export function buildShareUrl(origin: string, shareId: string): string {
  return `${origin}/s/${shareId}`;
}

async function fetchShares(search: URLSearchParams): Promise<ShareRecord[]> {
  search.set("select", SHARE_SELECT);
  const response = await supabaseAdminFetch(`/rest/v1/shares?${search.toString()}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch shares: ${response.status}`);
  }
  return (await response.json()) as ShareRecord[];
}

export async function getActiveShareForList(listId: string): Promise<ShareRecord | null> {
  const [share] = await fetchShares(
    new URLSearchParams({ list_id: `eq.${listId}`, revoked_at: "is.null", limit: "1" }),
  );
  return share ?? null;
}

export async function getActiveShareById(shareId: string): Promise<ShareRecord | null> {
  const [share] = await fetchShares(
    new URLSearchParams({ id: `eq.${shareId}`, revoked_at: "is.null", limit: "1" }),
  );
  return share ?? null;
}

/** Active share links of a user's lists, keyed by list id. */
export async function getActiveSharesForUser(userId: string): Promise<Map<string, ShareRecord>> {
  const shares = await fetchShares(new URLSearchParams({ user_id: `eq.${userId}`, revoked_at: "is.null" }));
  return new Map(shares.map((share) => [share.list_id, share]));
}

export async function createOrReuseShare(params: { userId: string; listId: string }): Promise<ShareRecord> {
  const existing = await getActiveShareForList(params.listId);
  if (existing) {
    return existing;
  }
  const response = await supabaseAdminFetch(`/rest/v1/shares?select=${encodeURIComponent(SHARE_SELECT)}`, {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({ user_id: params.userId, list_id: params.listId }),
  });
  if (response.status === 409) {
    // A concurrent call created it first (one active share per list).
    const raced = await getActiveShareForList(params.listId);
    if (raced) return raced;
  }
  if (!response.ok) {
    throw new Error(`Failed to create share: ${response.status}`);
  }
  const data = (await response.json()) as ShareRecord[];
  return data[0];
}

export async function revokeShareForUser(shareId: string, userId: string): Promise<boolean> {
  const search = new URLSearchParams({ id: `eq.${shareId}`, user_id: `eq.${userId}`, select: SHARE_SELECT });
  const response = await supabaseAdminFetch(`/rest/v1/shares?${search.toString()}`, {
    method: "PATCH",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({ revoked_at: new Date().toISOString() }),
  });
  if (!response.ok) {
    throw new Error(`Failed to revoke share: ${response.status}`);
  }
  const data = (await response.json()) as ShareRecord[];
  return data.length > 0;
}

export { getGiftList, isValidShareId, parseShareId, setGiftClaim, type GiftList, type GiftListItem } from "./public";
