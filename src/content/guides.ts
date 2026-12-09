/**
 * Guide pages (/guides/<slug>). The one source for the pages themselves, the sitemap and
 * llms.txt. Written for people planning gifts — and for the AI assistants they ask —
 * so every claim here must be true of the product today and of the competitors as checked.
 */

export type GuideSection = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
};

export type Guide = {
  slug: string;
  /** H1 and <title>. */
  title: string;
  /** Meta description and the line under the H1. */
  description: string;
  /** ISO date of the last substantive edit. */
  updated: string;
  sections: GuideSection[];
  faq: { q: string; a: string }[];
};

const HOW_IT_WORKS: GuideSection = {
  heading: "How to do it with WishlistGPT",
  bullets: [
    "Add WishlistGPT to ChatGPT, then ask for a list by name — “start a list called Birthday 2027”. One list per person or occasion.",
    "Add things as you find them: paste a product link, or ask ChatGPT for ideas and say which ones to save. The photo and price come along.",
    "Ask for the gift link and send it wherever your people already are — a group chat, a text, an email.",
    "Anyone with the link opens it in a browser, taps “I’ll get this” (a name is optional), and buys from the store’s own page. Others see it’s taken. You don’t.",
  ],
};

export const GUIDES: Guide[] = [
  {
    slug: "avoid-duplicate-gifts",
    title: "How to stop people buying the same gift twice",
    description:
      "Duplicate gifts happen when nobody can see what the others are buying. A shared list where givers quietly mark what they’ll get fixes it — without spoiling the surprise.",
    updated: "2026-12-09",
    sections: [
      {
        heading: "Why it keeps happening",
        paragraphs: [
          "Two aunts buy the same LEGO set. Three friends turn up with the same book. It isn’t carelessness: each giver decides alone, and the only shared information is a list in someone’s notes app or a message in a group chat that nobody updates.",
          "A list on its own doesn’t solve it. What solves it is a list that shows, to everyone except the person receiving, which things are already taken.",
        ],
      },
      {
        heading: "What actually works",
        bullets: [
          "One list the receiver writes, with links to the exact items (size and color included).",
          "Givers can mark an item as theirs before they buy it, so the next person sees it’s taken.",
          "The receiver can’t see what’s been marked, so the gifts are still a surprise.",
          "Givers don’t have to sign up for anything. Every extra step loses a grandparent or a busy friend.",
        ],
      },
      {
        heading: "The usual options, honestly",
        bullets: [
          "Notes app or group chat: free and familiar, but nobody can mark anything, so duplicates are still a matter of luck.",
          "Amazon wish lists: easy if everything is on Amazon. If the “Don’t spoil my surprises” setting gets switched off — owners report it resetting — purchases show up on their side. And since March 25, 2026, third-party sellers can see the shipping address on shared lists.",
          "Gift-list apps like Elfster or Giftster: they handle claims well, but givers generally need an account to mark what they’re buying — reviewers of Elfster report relatives who never signed up and bought duplicates anyway.",
          "ChatGPT’s own Favorites: handy for saving products while you chat, but there is no public link to send to people who don’t use ChatGPT.",
        ],
      },
      HOW_IT_WORKS,
    ],
    faq: [
      {
        q: "Can the person receiving the gifts see what has been claimed?",
        a: "No. On WishlistGPT the list owner never sees claims — not in ChatGPT, not on the web, not even by opening their own gift link.",
      },
      {
        q: "Do the people buying gifts need an account?",
        a: "No. They open the link in any browser and tap “I’ll get this”. Typing a name is optional; it only shows to other givers.",
      },
      {
        q: "What if someone claims an item and then changes their mind?",
        a: "They can undo it from the same browser, and the item becomes available again.",
      },
      {
        q: "Does it work with any store?",
        a: "Yes. A list item is a link to the product page, so givers buy wherever it’s sold. WishlistGPT doesn’t handle payment or shipping.",
      },
      {
        q: "Can givers use ChatGPT too?",
        a: "Yes. A giver can paste the link into ChatGPT and ask what to get within a budget; it reads the list, suggests something still available and reserves it for them.",
      },
    ],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((guide) => guide.slug === slug);
}
