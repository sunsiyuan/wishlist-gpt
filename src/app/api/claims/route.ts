import { NextRequest, NextResponse } from "next/server";
import { getSupabaseUserId } from "../../../server/auth/supabase";
import { getGiftList, setGiftClaim } from "../../../server/shares";
import { GIVER_COOKIE, hashClaimerKey, newClaimerKey } from "../../../server/claims/store";
import { trackBestEffort } from "../../../server/tracking/trackBestEffort";

/**
 * "I'll get this" / undo, from the public gift page. Givers have no account: the first claim
 * drops a long-lived random secret in a cookie, which is what lets the same browser undo later.
 */
export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as {
    share_id?: unknown;
    item_id?: unknown;
    name?: unknown;
    release?: unknown;
  } | null;
  if (!body || typeof body.share_id !== "string" || typeof body.item_id !== "string") {
    return NextResponse.json({ error: "share_id and item_id are required" }, { status: 400 });
  }
  const existingKey = request.cookies.get(GIVER_COOKIE)?.value;
  const key = existingKey ?? newClaimerKey();
  const keyHash = hashClaimerKey(key);
  const release = body.release === true;

  const outcome = await setGiftClaim({
    shareId: body.share_id,
    itemId: body.item_id,
    claimerKeyHash: keyHash,
    claimerName: typeof body.name === "string" ? body.name : null,
    claimerUserId: await getSupabaseUserId(request),
    release,
  });
  if (outcome === "not_found") {
    return NextResponse.json({ outcome }, { status: 404 });
  }
  trackBestEffort({
    event_name: release ? "web.gift.release" : "web.gift.claim",
    user_id: null,
    share_id: body.share_id,
    client_id: null,
    meta: { request_id: crypto.randomUUID(), x_vercel_id: request.headers.get("x-vercel-id"), outcome },
  });

  const gift = await getGiftList({ shareId: body.share_id, viewerKeyHash: keyHash });
  const response = NextResponse.json({ outcome, items: gift?.items ?? [], removed_claims: gift?.removed_claims ?? [] });
  if (!existingKey) {
    response.cookies.set(GIVER_COOKIE, key, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 400,
    });
  }
  return response;
}
