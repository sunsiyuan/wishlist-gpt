/**
 * Gift picks (/gifts/<slug>): partner products we feature, with disclosure. The one source for
 * the pages, the sitemap and llms.txt. Picks stay on the website — never inside the ChatGPT
 * plugin's tool responses.
 *
 * Product facts (title, image, prices) were read from the partner's own store on `pricesChecked`.
 */

export type Partner = {
  name: string;
  site: string;
  /** Link to a product on the partner's store, tracked for this partner arrangement. */
  link: (path: string) => string;
};

// Kervalia's UpPromote affiliate ref (10% of sale, since 2026-12-09) rides on every link; the UTM
// tags keep our traffic visible in their Shopify analytics too.
export const PARTNERS: Record<string, Partner> = {
  kervalia: {
    name: "Kervalia",
    site: "https://kervaliamahjong.com",
    link: (path) =>
      `https://kervaliamahjong.com${path}?sca_ref=12927132.t4yC3ywz4qk&utm_source=wishlistgpt&utm_medium=referral&utm_campaign=gift-picks`,
  },
};

/**
 * Seasonal windows (MM-DD, inclusive, UTC). A pick with a season shows only inside its window and
 * drops off the page by itself afterwards; a pick without one is year-round (the core of a page).
 */
export const SEASONS = {
  christmas: { name: "Christmas", from: "10-15", until: "12-25" },
} as const;

export type SeasonKey = keyof typeof SEASONS;

export function inSeason(key: SeasonKey, date = new Date()): boolean {
  const { from, until } = SEASONS[key];
  const md = date.toISOString().slice(5, 10);
  return from <= until ? md >= from && md <= until : md >= from || md <= until;
}

export type Pick = {
  partner: keyof typeof PARTNERS;
  /** Omit for year-round picks. */
  season?: SeasonKey;
  title: string;
  path: string;
  image: string;
  listPrice: string;
  salePrice: string | null;
  blurb: string;
  details: string[];
};

export type PicksPage = {
  slug: string;
  title: string;
  description: string;
  updated: string;
  pricesChecked: string;
  sections: { heading: string; paragraphs?: string[]; bullets?: string[] }[];
  picks: Pick[];
  faq: { q: string; a: string }[];
};

export const PICKS_PAGES: PicksPage[] = [
  {
    slug: "american-mahjong-sets",
    title: "American mahjong sets as gifts: what to know before you buy",
    description:
      "American mahjong needs the right tile count, racks and a yearly card. What to check before gifting a set, plus a few sets we like.",
    updated: "2026-12-09",
    pricesChecked: "2026-12-09",
    sections: [
      {
        heading: "Who it’s for",
        paragraphs: [
          "American mahjong is a table game played by four people in regular groups — weekly games with friends are common, and plenty of new players are joining. A set is a lasting, personal gift: players keep one for years and often care a lot about how the tiles look.",
        ],
      },
      {
        heading: "Check these before you buy",
        bullets: [
          "It must be an American set. American mahjong uses jokers and flowers; a game needs 152 tiles, and sets usually come with 160–166. Chinese sets have 144 tiles and won’t work.",
          "Racks. Four racks (with pushers) keep tiles upright and are standard at the table. Many sets include them; some premium sets don’t, so check — and add racks to the gift if they’re missing.",
          "The NMJL card. The National Mah Jongg League publishes a new card of winning hands every year, released around April. It isn’t included with any set; it costs about $14 per player, and orders for the next year’s card usually open around late December or January.",
          "The look. Tile artwork and the color of the backs are the personal part. If you’re unsure, a non-seasonal design gets played all year.",
          "Budget. Standard sets often run $40–$120; premium acrylic and designer sets go from about $150 up.",
        ],
      },
      {
        heading: "Make it a complete gift",
        bullets: [
          "Set + racks (if not included) + the coming year’s NMJL card is a gift they can play with on day one.",
          "Not sure which design? Put two or three on a gift list and let them choose — or ask the person who’s collecting ideas.",
        ],
      },
    ],
    picks: [
      {
        partner: "kervalia",
        title: "Savannah Chimes Mahjong Set",
        path: "/products/the-kervalia-mahjong-set",
        image: "https://cdn.shopify.com/s/files/1/0853/4976/1259/files/kv11-gallery-01-1600.webp?v=1794991459",
        listPrice: "$249.99",
        salePrice: "$219.99",
        blurb: "Not seasonal \u2014 garden flowers, hummingbirds and wind chimes on luminous aqua pearl backs. One to play all year.",
        details: ["160 tiles, storage bag, dice with pouch, instruction guide, rules card, gift packaging", "Racks, mat and chips not included"],
      },
      {
        partner: "kervalia",
        season: "christmas",
        title: "Christmas Open House",
        path: "/products/christmas-open-house",
        image: "https://cdn.shopify.com/s/files/1/0853/4976/1259/files/kv-oh-gallery-01-w08.webp?v=1795768105",
        listPrice: "$299.99",
        salePrice: "$199.99",
        blurb: "A warm holiday-home theme: iced-cookie letters, wrapped presents and holiday scenes, with Gilded Ruby backs.",
        details: ["160 engraved acrylic tiles, 23 × 16 × 32 mm", "Includes gift box, storage bag, Christmas dice, instructions, a rules card and five ornaments", "Racks aren’t listed as included"],
      },
      {
        partner: "kervalia",
        season: "christmas",
        title: "Christmas Market Day",
        path: "/products/christmas-mahjong",
        image: "https://cdn.shopify.com/s/files/1/0853/4976/1259/files/kv-christmas-tile-overview.webp?v=1795680434",
        listPrice: "$299.99",
        salePrice: "$199.99",
        blurb: "A festive-outing theme: peppermint swirls, strings of lights and market finds, with Holly Green backs engraved with holly.",
        details: ["160 engraved acrylic tiles, 23 × 16 × 32 mm", "Includes gift box, storage bag, Christmas dice, instructions, a rules card and five ornaments", "Racks aren’t listed as included"],
      },
    ],
    faq: [
      {
        q: "Can you play American mahjong with a Chinese set?",
        a: "Not properly. Chinese sets have 144 tiles and no jokers; American play needs jokers and at least 152 tiles.",
      },
      {
        q: "Is the NMJL card included with a set?",
        a: "No. It’s sold separately by the National Mah Jongg League each year, one per player.",
      },
      {
        q: "Do the Kervalia sets include racks?",
        a: "Racks aren’t listed among what comes in the box; the Savannah Chimes page says outright that racks, mat and chips are not included. Add racks if the person doesn’t already have them.",
      },
    ],
  },
];

export function getPicksPage(slug: string): PicksPage | undefined {
  return PICKS_PAGES.find((page) => page.slug === slug);
}
