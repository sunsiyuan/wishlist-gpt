import "server-only";

import { listItemsForList, type ItemRecord } from "../items/store";
import { getListById } from "../lists/store";
import { getProfileForUserAdmin } from "../profiles/store";
import { claimItem, getActiveClaims, getClaimsOnRemovedItems, releaseClaim } from "../claims/store";
import { getActiveShareById } from "./index";
import {
  formatOptions,
  getCardTitle,
  getMerchantLogoUrl,
  getPriceText,
  getSourceUrl,
  resolveDomain,
} from "../../lib/itemDisplay";

/** available: nobody has it · claimed: another giver has it · yours: this viewer claimed it. */
export type GiftStatus = "available" | "claimed" | "yours";

export type GiftListItem = {
  id: string;
  title: string;
  url: string | null;
  domain: string | null;
  logo: string | null;
  image: string | null;
  price: string | null;
  options: string | null;
  note: string | null;
  status: GiftStatus;
  claimed_by: string | null;
};

export type GiftList = {
  share_id: string;
  list_name: string;
  owner_name: string | null;
  owner_user_id: string;
  list_id: string;
  items: GiftListItem[];
  /** Items this viewer claimed that the owner has since removed (empty without a viewer). */
  removed_claims: { id: string; title: string }[];
};

const SHARE_ID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidShareId(shareId: string): boolean {
  return SHARE_ID_REGEX.test(shareId);
}

/** Accepts a bare share id or any URL containing /s/<id>. */
export function parseShareId(linkOrId: string): string | null {
  const match = linkOrId.trim().match(/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i);
  return match ? match[1].toLowerCase() : null;
}

// The profile default is a placeholder, not a name worth showing to grandma.
const PLACEHOLDER_NICKNAMES = new Set(["nickname", ""]);

function toGiftItem(item: ItemRecord, status: GiftStatus, claimedBy: string | null, locale?: string): GiftListItem {
  return {
    id: item.id,
    title: getCardTitle(item),
    url: getSourceUrl(item),
    domain: resolveDomain(item),
    logo: getMerchantLogoUrl(item),
    image: item.image_url,
    price: getPriceText(item, locale),
    options: formatOptions(item),
    note: item.personal_note,
    status,
    claimed_by: status === "claimed" ? claimedBy : null,
  };
}

/**
 * The list as a giver sees it: items plus who-has-what. Never call this for the list owner's own
 * views — the claim state is the surprise.
 */
export async function getGiftList(params: {
  shareId: string;
  viewerKeyHash?: string | null;
  locale?: string;
}): Promise<GiftList | null> {
  if (!isValidShareId(params.shareId)) return null;
  const share = await getActiveShareById(params.shareId);
  if (!share) return null;
  const [list, items, profile] = await Promise.all([
    getListById(share.list_id),
    listItemsForList({ listId: share.list_id }),
    getProfileForUserAdmin(share.user_id),
  ]);
  if (!list) return null;
  const [claims, removed] = await Promise.all([
    getActiveClaims(items.map((item) => item.id)),
    params.viewerKeyHash
      ? getClaimsOnRemovedItems({ listId: list.id, claimerKeyHash: params.viewerKeyHash })
      : Promise.resolve([]),
  ]);
  const nickname = profile?.nickname?.trim() ?? "";
  return {
    share_id: share.id,
    list_name: list.name,
    owner_name: PLACEHOLDER_NICKNAMES.has(nickname.toLowerCase()) ? null : nickname,
    owner_user_id: share.user_id,
    list_id: list.id,
    removed_claims: removed.map((row) => ({ id: row.item_id, title: row.title?.trim() || "an item" })),
    items: items.map((item) => {
      const claim = claims.get(item.id);
      const status: GiftStatus = !claim
        ? "available"
        : params.viewerKeyHash && claim.claimer_key_hash === params.viewerKeyHash
          ? "yours"
          : "claimed";
      return toGiftItem(item, status, claim?.claimer_name ?? null, params.locale);
    }),
  };
}

export type ClaimOutcome = "claimed" | "already_yours" | "taken" | "released" | "not_yours" | "not_found" | "owner";

/** Claim or release one item on a shared list, on behalf of the giver identified by keyHash. */
export async function setGiftClaim(params: {
  shareId: string;
  itemId: string;
  claimerKeyHash: string;
  claimerName?: string | null;
  claimerUserId?: string | null;
  release?: boolean;
}): Promise<ClaimOutcome> {
  const list = await getGiftList({ shareId: params.shareId, viewerKeyHash: params.claimerKeyHash });
  if (!list) return "not_found";
  // Acknowledging the "owner removed this" notice releases the giver's claim on the removed item.
  if (params.release && list.removed_claims.some((entry) => entry.id === params.itemId)) {
    const released = await releaseClaim({ itemId: params.itemId, claimerKeyHash: params.claimerKeyHash });
    return released ? "released" : "not_yours";
  }
  const item = list.items.find((entry) => entry.id === params.itemId);
  if (!item) return "not_found";
  // The owner must not learn (or set) claim state on their own list.
  if (params.claimerUserId && params.claimerUserId === list.owner_user_id) return "owner";

  if (params.release) {
    const released = await releaseClaim({ itemId: item.id, claimerKeyHash: params.claimerKeyHash });
    return released ? "released" : "not_yours";
  }
  if (item.status === "yours") return "already_yours";
  if (item.status === "claimed") return "taken";
  const name = params.claimerName?.trim().slice(0, 60) || null;
  const ok = await claimItem({
    itemId: item.id,
    claimerName: name,
    claimerKeyHash: params.claimerKeyHash,
    claimerUserId: params.claimerUserId,
  });
  return ok ? "claimed" : "taken";
}
