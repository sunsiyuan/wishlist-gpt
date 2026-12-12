import "server-only";

import { after } from "next/server";
import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { RequestHandlerExtra } from "@modelcontextprotocol/sdk/shared/protocol.js";
import type { ServerRequest, ServerNotification } from "@modelcontextprotocol/sdk/types.js";
import type { ItemRecord } from "../items/store";
import {
  listItemsForList,
  softDeleteItem,
  updateItemDisplayFields,
  updatePersonalNote,
} from "../items/store";
import { addItemForUser } from "../items/addItem";
import {
  buildShareUrl,
  createOrReuseShare,
  getActiveSharesForUser,
  getGiftList,
  parseShareId,
  setGiftClaim,
} from "../shares";
import { getListById, ListChoiceError, listListsForUser, resolveList, type ListRecord } from "../lists/store";
import { hashClaimerKey, userClaimerKey } from "../claims/store";
import { createFeedback, checkRateLimit } from "../feedback/store";
import { sendTelegramFeedback } from "../feedback/notify";
import { trackBestEffort } from "../tracking/trackBestEffort";
import {
  formatOptions,
  getCardTitle,
  getMerchantLogoUrl,
  getPriceText,
  getSourceUrl,
  resolveDomain,
} from "../../lib/itemDisplay";
import { WISHLIST_WIDGET_HTML, WISHLIST_WIDGET_URI } from "./widget";

type Extra = RequestHandlerExtra<ServerRequest, ServerNotification>;

const WIDGET_MIME_TYPE = "text/html+skybridge";

// Merchant favicons are always served from Google's favicon service; cover images are re-hosted
// to Supabase Storage. The widget sandbox CSP must allowlist both so images render.
const FAVICON_HOST = "https://www.google.com";
// Google's favicon service redirects to its gstatic CDN, which must be allowed too.
const FAVICON_CDN = "https://*.gstatic.com";

function widgetResourceDomains(): string[] {
  const domains = [FAVICON_HOST, FAVICON_CDN];
  try {
    if (process.env.SUPABASE_URL) {
      domains.unshift(new URL(process.env.SUPABASE_URL).origin);
    }
  } catch {
    // Ignore a malformed SUPABASE_URL; favicons still render.
  }
  return domains;
}


/** _meta that binds a tool result to the inline wishlist widget (Apps SDK convention). */
const WISHLIST_WIDGET_META = {
  "openai/outputTemplate": WISHLIST_WIDGET_URI,
  "openai/resultCanProduceWidget": true,
  "openai/widgetAccessible": true,
} as const;

const displayItemSchema = {
  id: z.string(),
  title: z.string(),
  url: z.string().nullable(),
  domain: z.string().nullable(),
  price: z.string().nullable(),
  image: z.string().nullable(),
  logo: z.string().nullable(),
  options: z.string().nullable(),
  note: z.string().nullable(),
};

const ownerOutputSchema = {
  mode: z.literal("owner"),
  lists: z.array(
    z.object({ name: z.string(), share_url: z.string().nullable(), items: z.array(z.object(displayItemSchema)) }),
  ),
};

const giverOutputSchema = {
  mode: z.literal("giver").optional(),
  share_url: z.string().optional(),
  list_name: z.string().optional(),
  owner_name: z.string().nullable().optional(),
  items: z
    .array(
      z.object({
        ...displayItemSchema,
        status: z.enum(["available", "claimed", "yours"]),
        claimed_by: z.string().nullable(),
      }),
    )
    .optional(),
  lists: ownerOutputSchema.lists.optional(),
};

function requireUserId(extra: Extra): string {
  const userId = (extra.authInfo?.extra as { userId?: string } | undefined)?.userId;
  if (!userId) {
    throw new Error("unauthorized");
  }
  return userId;
}

/**
 * Emit an analytics event for an MCP tool call (best-effort). Mirrors the web `web.*` events;
 * the MCP surface is where the product actually happens now, so we track it as `mcp.*` with the
 * calling client id (ChatGPT vs other MCP clients) for funnel analysis.
 */
function trackTool(extra: Extra, eventName: string, meta: Record<string, unknown> = {}): void {
  const userId = (extra.authInfo?.extra as { userId?: string } | undefined)?.userId ?? null;
  const clientId = extra.authInfo?.clientId ?? null;
  trackBestEffort({
    event_name: eventName,
    user_id: userId,
    share_id: null,
    client_id: clientId,
    meta: { request_id: crypto.randomUUID(), x_vercel_id: null, ...meta },
  });
}

function toDisplayItem(item: ItemRecord) {
  return {
    id: item.id,
    title: getCardTitle(item),
    url: getSourceUrl(item),
    domain: resolveDomain(item),
    price: getPriceText(item),
    image: item.image_url,
    logo: getMerchantLogoUrl(item),
    options: formatOptions(item),
    note: item.personal_note,
  };
}

function resolveOrigin(extra: Extra): string {
  const headers = extra.requestInfo?.headers;
  const proto = firstHeader(headers?.["x-forwarded-proto"]);
  const host = firstHeader(headers?.["x-forwarded-host"]) ?? firstHeader(headers?.host);
  if (proto && host) {
    return `${proto}://${host}`;
  }
  return process.env.BASE_URL?.replace(/\/+$/, "") || "https://wishlistgpt.com";
}

function firstHeader(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

/**
 * Register the wishlist widget resource and the four MCP tools on the given server.
 * Tools call the existing `src/server/*` stores directly (no HTTP hop).
 */
export function registerWishlistApp(server: McpServer): void {
  const resourceDomains = widgetResourceDomains();
  // Sent both on the resource listing and on the resources/read contents item — ChatGPT applies
  // the sandbox CSP from the contents; without it the iframe falls back to img-src 'self' data:.
  const widgetMeta = {
    "openai/widgetDescription": "An interactive grid of the user's saved wishlist items.",
    "openai/widgetPrefersBorder": true,
    // Sandbox CSP: allow cover images (Supabase Storage) + merchant favicons (Google).
    // Set in both the OpenAI-specific (snake_case) and MCP Apps standard (camelCase) forms.
    "openai/widgetCSP": {
      connect_domains: [],
      resource_domains: resourceDomains,
    },
    ui: {
      csp: {
        connectDomains: [],
        resourceDomains,
      },
    },
  };
  server.registerResource(
    "wishlist-widget",
    WISHLIST_WIDGET_URI,
    {
      title: "Wishlist",
      mimeType: WIDGET_MIME_TYPE,
      _meta: widgetMeta,
    },
    async () => ({
      contents: [
        {
          uri: WISHLIST_WIDGET_URI,
          mimeType: WIDGET_MIME_TYPE,
          text: WISHLIST_WIDGET_HTML,
          _meta: widgetMeta,
        },
      ],
    }),
  );

  const listArg = z
    .string()
    .optional()
    .describe(
      "Name of the list, e.g. \"Mia's Christmas\". Omit only when the user has a single list.",
    );
  const linkArg = z
    .string()
    .min(1)
    .describe("The gift link the user pasted (https://wishlistgpt.com/s/…), or just its id.");

  /** Owner view of the given lists — items without any claim state. */
  async function ownerView(userId: string, lists: ListRecord[], origin: string) {
    const shares = await getActiveSharesForUser(userId);
    return Promise.all(
      lists.map(async (list) => {
        const share = shares.get(list.id);
        return {
          name: list.name,
          share_url: share ? buildShareUrl(origin, share.id) : null,
          items: (await listItemsForList({ listId: list.id })).map(toDisplayItem),
        };
      }),
    );
  }

  function listChoiceError(error: unknown) {
    if (error instanceof ListChoiceError) {
      return { content: [{ type: "text" as const, text: error.message }], isError: true };
    }
    throw error;
  }

  server.registerTool(
    "list_wishlist",
    {
      title: "View lists",
      description:
        "Show the user's own gift lists as a visual grid (all lists, or one by name), with a share action. Use when they ask to see, review, or open their list(s).",
      inputSchema: { list: listArg },
      outputSchema: ownerOutputSchema,
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
      _meta: {
        ...WISHLIST_WIDGET_META,
        "openai/toolInvocation/invoking": "Opening your lists…",
        "openai/toolInvocation/invoked": "Here are your lists.",
      },
    },
    async (args, extra) => {
      const userId = requireUserId(extra);
      let lists = await listListsForUser(userId);
      if (args.list) {
        const wanted = args.list.trim().toLowerCase();
        const match = lists.filter((list) => list.name.trim().toLowerCase() === wanted);
        if (!match.length) {
          const names = lists.map((list) => `"${list.name}"`).join(", ") || "none yet";
          return {
            content: [{ type: "text", text: `No list named "${args.list}". Their lists: ${names}.` }],
            isError: true,
          };
        }
        lists = match;
      }
      const view = await ownerView(userId, lists, resolveOrigin(extra));
      const total = view.reduce((sum, list) => sum + list.items.length, 0);
      trackTool(extra, "mcp.list_wishlist", { lists: view.length, count: total });
      const text = view.length
        ? view.map((list) => `"${list.name}": ${list.items.length} item${list.items.length === 1 ? "" : "s"}`).join("; ")
        : "No lists yet. Ask what they'd love, or paste a product link, and save it with add_to_wishlist.";
      return {
        content: [{ type: "text", text }],
        structuredContent: { mode: "owner" as const, lists: view },
      };
    },
  );

  server.registerTool(
    "add_to_wishlist",
    {
      title: "Add to list",
      description:
        "Save one or more products to one of the user's gift lists (a new list name creates that list). For each product pass the exact URL the user provided, and — when you can determine them from the page or the conversation — title, image URL, price and merchant domain. Do not invent values: omit any field you are unsure about. Don't add a product that's already on that list.",
      inputSchema: {
        list: listArg,
        items: z
          .array(
            z.object({
              url: z
                .string()
                .min(1)
                .describe(
                  "The product page URL, verbatim as the user gave it. Do NOT modify, shorten, follow redirects, or swap locale/variant.",
                ),
              title: z
                .string()
                .optional()
                .describe(
                  "The product's name as shown on the page — just the product, no merchant name and no marketing tagline. Keep it concise.",
                ),
              image_url: z
                .string()
                .optional()
                .describe(
                  "Direct https URL to the product's main image file (jpg/png/webp) — NOT the product page URL. Pick the largest primary/hero product shot — not a thumbnail, not an image from a \"related/recommended products\" section, not a site logo or banner. If a variant (e.g. a color in options) is chosen, prefer that variant's image. Include it whenever you've seen the product (page, search result, or listing), e.g. the og:image; it's the card's cover. Omit only if you genuinely don't have one; never guess.",
                ),
              price_text: z
                .string()
                .optional()
                .describe(
                  'The price exactly as shown, including the currency symbol, e.g. "$29.99". Use the current price (the sale price if on sale).',
                ),
              price_amount_minor: z
                .number()
                .int()
                .nonnegative()
                .optional()
                .describe(
                  "Numeric price in minor units (cents): 2999 for $29.99. Provide ONLY together with currency, and only when you are certain of the exact amount.",
                ),
              currency: z
                .string()
                .optional()
                .describe("ISO 4217 code, uppercase (USD, EUR, GBP …). Provide only together with price_amount_minor."),
              merchant_domain: z
                .string()
                .optional()
                .describe('The bare registrable domain, lowercase, no scheme/www/path, e.g. "nike.com".'),
              options: z
                .record(z.string())
                .optional()
                .describe(
                  'The specific variant wanted, as attribute->value, e.g. {"Color":"Black","Size":"Kids 4T"}. Givers buy exactly this, so include only what is decided; never guess a size.',
                ),
              variant_url: z
                .string()
                .optional()
                .describe("URL of the specific chosen variant/SKU, if the page exposes one — a precise buy link."),
              note_for_givers: z
                .string()
                .max(280)
                .optional()
                .describe('Optional note shown to givers, e.g. "any color is fine". Only what the user said.'),
            }),
          )
          .min(1)
          .max(20)
          .describe("The products to save."),
      },
      outputSchema: {
        ...ownerOutputSchema,
        added: z.number(),
        failed: z.array(z.object({ url: z.string(), reason: z.string() })),
      },
      annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
      _meta: {
        ...WISHLIST_WIDGET_META,
        "openai/toolInvocation/invoking": "Saving…",
        "openai/toolInvocation/invoked": "Saved.",
      },
    },
    async (args, extra) => {
      const userId = requireUserId(extra);
      let list: ListRecord;
      try {
        list = (await resolveList({ userId, name: args.list, createIfMissing: true }))!;
      } catch (error) {
        return listChoiceError(error);
      }
      // Run items concurrently — each does a synchronous image re-host, so a sequential loop
      // would be N× slower. Batch latency ≈ the slowest single item.
      const results = await Promise.allSettled(
        args.items.map(async (entry) => {
          const item = await addItemForUser({
            userId,
            listId: list.id,
            url: entry.url,
            hints: {
              title: entry.title,
              image_url: entry.image_url,
              price_text: entry.price_text,
              price_amount_minor: entry.price_amount_minor,
              currency: entry.currency,
              merchant_domain: entry.merchant_domain,
              options: entry.options,
              variant_url: entry.variant_url,
            },
          });
          if (entry.note_for_givers?.trim()) {
            await updatePersonalNote({ userId, itemId: item.id, note: entry.note_for_givers.trim() });
          }
          return item;
        }),
      );
      const failed: { url: string; reason: string }[] = [];
      let added = 0;
      results.forEach((result, i) => {
        if (result.status === "fulfilled") {
          added += 1;
        } else {
          failed.push({
            url: args.items[i].url,
            reason: result.reason instanceof Error ? result.reason.message : "unknown_error",
          });
        }
      });

      const lists = await ownerView(userId, [list], resolveOrigin(extra));
      trackTool(extra, "mcp.add_to_wishlist", { requested: args.items.length, added, failed: failed.length });
      const summary =
        added > 0
          ? `Saved ${added} item${added === 1 ? "" : "s"} to "${list.name}".` +
            (failed.length ? ` ${failed.length} could not be saved.` : "")
          : "Nothing was saved.";
      return {
        content: [{ type: "text", text: summary }],
        structuredContent: { mode: "owner" as const, lists, added, failed },
      };
    },
  );

  server.registerTool(
    "remove_from_wishlist",
    {
      title: "Remove from list",
      description: "Remove items from the user's own list, by the item ids shown in their list.",
      inputSchema: { item_ids: z.array(z.string()).min(1).max(50).describe("Ids of the items to remove.") },
      outputSchema: { removed: z.number() },
      annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: false },
    },
    async (args, extra) => {
      const userId = requireUserId(extra);
      const results = await Promise.all(args.item_ids.map((itemId) => softDeleteItem({ userId, itemId })));
      const removed = results.filter(Boolean).length;
      trackTool(extra, "mcp.remove_from_wishlist", { requested: args.item_ids.length, removed });
      return {
        content: [{ type: "text", text: `Removed ${removed} item${removed === 1 ? "" : "s"}.` }],
        structuredContent: { removed },
      };
    },
  );

  server.registerTool(
    "update_wishlist_item",
    {
      title: "Update item",
      description:
        "Change an item on the user's own list: the note shown to givers, and/or the chosen variant (size/color).",
      inputSchema: {
        item_id: z.string().describe("Id of the item."),
        note_for_givers: z
          .string()
          .max(280)
          .nullable()
          .optional()
          .describe("New note shown to givers; null clears it."),
        options: z
          .record(z.string())
          .optional()
          .describe('Replacement variant, e.g. {"Size":"Kids 5T"}.'),
      },
      outputSchema: { ok: z.boolean() },
      annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
    },
    async (args, extra) => {
      const userId = requireUserId(extra);
      let ok = true;
      if (args.note_for_givers !== undefined) {
        const note = args.note_for_givers?.trim() || null;
        ok = !!(await updatePersonalNote({ userId, itemId: args.item_id, note })) && ok;
      }
      if (args.options) {
        ok = !!(await updateItemDisplayFields({ userId, itemId: args.item_id, updates: { options: args.options } })) && ok;
      }
      trackTool(extra, "mcp.update_wishlist_item", { ok });
      return {
        content: [{ type: "text", text: ok ? "Updated." : "No such item on their lists." }],
        structuredContent: { ok },
        isError: !ok,
      };
    },
  );

  server.registerTool(
    "share_wishlist",
    {
      title: "Get gift link",
      description:
        "Get (or create) the gift link for one of the user's lists. Anyone with the link can open it in a browser, without signing up, and mark what they'll buy — the owner never sees who or what.",
      inputSchema: { list: listArg },
      outputSchema: { list: z.string(), share_url: z.string() },
      annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
    },
    async (args, extra) => {
      const userId = requireUserId(extra);
      let list: ListRecord | null;
      try {
        list = await resolveList({ userId, name: args.list, createIfMissing: false });
      } catch (error) {
        return listChoiceError(error);
      }
      if (!list) {
        return { content: [{ type: "text", text: `No list named "${args.list}".` }], isError: true };
      }
      const share = await createOrReuseShare({ userId, listId: list.id });
      const shareUrl = buildShareUrl(resolveOrigin(extra), share.id);
      trackTool(extra, "mcp.share_wishlist", { share_id: share.id });
      return {
        content: [
          {
            type: "text",
            text: `Gift link for "${list.name}": ${shareUrl} — send it to family; they can open it anywhere, no sign-up.`,
          },
        ],
        structuredContent: { list: list.name, share_url: shareUrl },
      };
    },
  );

  // ---- Giver side ------------------------------------------------------------------------------

  async function giverResult(extra: Extra, shareId: string, userId: string, origin: string, text?: string) {
    const gift = await getGiftList({ shareId, viewerKeyHash: hashClaimerKey(userClaimerKey(userId)) });
    if (!gift) {
      return { content: [{ type: "text" as const, text: "That gift link doesn't exist or was turned off." }], isError: true };
    }
    if (gift.owner_user_id === userId) {
      // Opening your own link must not leak who bought what.
      const lists = await ownerView(userId, [(await getListById(gift.list_id))!], origin);
      return {
        content: [{ type: "text" as const, text: "This is the user's own list — claims are hidden from them." }],
        structuredContent: { mode: "owner" as const, lists },
      };
    }
    const shareUrl = buildShareUrl(origin, gift.share_id);
    const available = gift.items.filter((item) => item.status === "available").length;
    const removedNote = gift.removed_claims.length
      ? ` Note: the list owner removed ${gift.removed_claims.map((entry) => `"${entry.title}"`).join(", ")}, which this user had said they'd get — tell them before they buy it.`
      : "";
    const summary =
      (text ?? 
      `"${gift.list_name}"${gift.owner_name ? ` from ${gift.owner_name}` : ""}: ${gift.items.length} items, ${available} still available.`) +
      removedNote;
    return {
      content: [{ type: "text" as const, text: summary }],
      structuredContent: {
        mode: "giver" as const,
        share_url: shareUrl,
        list_name: gift.list_name,
        owner_name: gift.owner_name,
        items: gift.items,
      },
    };
  }

  server.registerTool(
    "open_gift_list",
    {
      title: "Open a gift list",
      description:
        "Open someone else's gift list from the link they sent, to help the user pick a gift. Shows which items are still available, already taken by another giver, or claimed by this user.",
      inputSchema: { link: linkArg },
      outputSchema: giverOutputSchema,
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
      _meta: {
        ...WISHLIST_WIDGET_META,
        "openai/toolInvocation/invoking": "Opening the gift list…",
        "openai/toolInvocation/invoked": "Here's the gift list.",
      },
    },
    async (args, extra) => {
      const userId = requireUserId(extra);
      const shareId = parseShareId(args.link);
      if (!shareId) {
        return { content: [{ type: "text", text: "That doesn't look like a WishlistGPT gift link." }], isError: true };
      }
      trackTool(extra, "mcp.open_gift_list", { share_id: shareId });
      return giverResult(extra, shareId, userId, resolveOrigin(extra));
    },
  );

  for (const release of [false, true]) {
    server.registerTool(
      release ? "release_gift" : "claim_gift",
      {
        title: release ? "Undo a claim" : "Claim a gift",
        description: release
          ? "Undo the user's own claim on an item of someone else's gift list, so others can buy it."
          : "Mark an item on someone else's gift list as \"I'll get this\" so no other giver buys it too. Do this once the user has decided; the list owner won't see it.",
        inputSchema: {
          link: linkArg,
          item_id: z.string().describe("Id of the item, from open_gift_list."),
          ...(release
            ? {}
            : {
                giver_name: z
                  .string()
                  .max(60)
                  .optional()
                  .describe('How other givers see the claim, e.g. "Grandma Sue". Ask if unknown; optional.'),
              }),
        },
        outputSchema: { ...giverOutputSchema, outcome: z.string() },
        annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
        _meta: WISHLIST_WIDGET_META,
      },
      async (args, extra) => {
        const userId = requireUserId(extra);
        const shareId = parseShareId(args.link);
        if (!shareId) {
          return { content: [{ type: "text", text: "That doesn't look like a WishlistGPT gift link." }], isError: true };
        }
        const outcome = await setGiftClaim({
          shareId,
          itemId: args.item_id,
          claimerKeyHash: hashClaimerKey(userClaimerKey(userId)),
          claimerName: "giver_name" in args ? (args.giver_name as string | undefined) : undefined,
          claimerUserId: userId,
          release,
        });
        trackTool(extra, release ? "mcp.release_gift" : "mcp.claim_gift", { share_id: shareId, outcome });
        const messages: Record<string, string> = {
          claimed: "Claimed — nobody else will buy it. Give them the item's link to buy it.",
          already_yours: "They had already claimed this one.",
          taken: "Someone else already claimed this item — pick another.",
          released: "Claim undone; others can buy it now.",
          not_yours: "There was no claim of theirs on this item.",
          not_found: "That item isn't on this list.",
          owner: "This is their own list — they can't claim from it.",
        };
        const result = await giverResult(extra, shareId, userId, resolveOrigin(extra), messages[outcome]);
        const ok = outcome === "claimed" || outcome === "already_yours" || outcome === "released";
        return {
          ...result,
          structuredContent: { ...(result.structuredContent ?? {}), outcome },
          isError: !ok || undefined,
        };
      },
    );
  }

  server.registerTool(
    "send_feedback",
    {
      title: "Send feedback",
      description: "Send a short feedback message to the WishlistGPT team.",
      inputSchema: {
        message: z.string().min(1).max(1000).describe("The feedback message."),
      },
      outputSchema: { ok: z.boolean() },
      annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
    },
    async (args, extra) => {
      const userId = requireUserId(extra);
      const allowed = await checkRateLimit({ userId, windowSeconds: 60 });
      if (!allowed) {
        trackTool(extra, "mcp.send_feedback", { rate_limited: true });
        return {
          content: [{ type: "text", text: "You're sending feedback too quickly — try again in a minute." }],
          structuredContent: { ok: false },
          isError: true,
        };
      }
      const message = args.message.trim();
      const result = await createFeedback({
        userId,
        message,
        meta: { context: { source: "mcp" } },
      });
      after(async () => {
        try {
          await sendTelegramFeedback({
            feedbackId: result.id,
            userId,
            message,
            context: { source: "mcp" },
          });
        } catch {
          // Best-effort only.
        }
      });
      trackTool(extra, "mcp.send_feedback", { rate_limited: false });
      return {
        content: [{ type: "text", text: "Thanks — your feedback was sent." }],
        structuredContent: { ok: true },
      };
    },
  );
}
