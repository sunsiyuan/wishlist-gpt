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
          "Gift-list apps like Elfster, GiftList or Giftster: they handle claims, and most now let guests reserve without an account (some ask for a name and email). They differ in what the receiver can see — some show that an item is taken, some let the owner reveal who. See our comparison of gift list apps.",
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
        a: "Yes. A giver can paste the link into ChatGPT and ask what to get within a budget; it reads the list and suggests something still available. With the WishlistGPT plugin connected, it can also reserve the item for them.",
      },
    ],
  },
  {
    slug: "birthday-wish-list",
    title: "How to share a birthday wish list people will actually use",
    description:
      "A birthday list works when it takes friends ten seconds to open and pick from. One link, exact items, and a way to say “I’ve got this one” — no app, no sign-up.",
    updated: "2026-12-09",
    sections: [
      {
        heading: "What makes a birthday list work",
        bullets: [
          "Exact items, with links: the size, the color, the edition. “A good book” gets you three good books.",
          "A spread of prices, so the friend with $20 and the aunt with $100 both find something.",
          "A note where it matters — “any color is fine”, “size M”, “the 2026 edition”.",
          "One link you can drop in the group chat, that opens on any phone without an app.",
          "A way for people to mark what they’re getting, hidden from you, so two friends don’t buy the same thing.",
        ],
      },
      {
        heading: "Making the list without the busywork",
        paragraphs: [
          "Most people don’t make a birthday list because collecting links is tedious. With WishlistGPT you do it while you’re already asking ChatGPT for ideas: “I’m turning 35 and I’m into trail running and cooking — suggest a few things under $80 and save the ones I like to my birthday list.” Paste links for anything you found elsewhere.",
        ],
      },
      HOW_IT_WORKS,
    ],
    faq: [
      {
        q: "Isn’t it awkward to send people a list?",
        a: "Most people would rather buy something you want than guess. Sending the link when someone asks “what do you want?” is the easy moment.",
      },
      {
        q: "Will I see who is getting what?",
        a: "No. Claims are hidden from the list owner everywhere, including on your own gift link.",
      },
      {
        q: "Can I keep one list for every birthday?",
        a: "Yes, or start a new one each year. You can have as many named lists as you like.",
      },
    ],
  },
  {
    slug: "christmas-list-for-family",
    title: "How to share your kids’ Christmas lists with grandparents and relatives",
    description:
      "One list per kid, one link per list, and a button relatives tap to say they’ve got it — so nobody doubles up and the kids still get surprises.",
    updated: "2026-12-09",
    sections: [
      {
        heading: "The problem with the family group chat",
        paragraphs: [
          "Every December the same thing happens: a list goes into the family chat, three people quietly pick the same toy, and someone asks “did anyone get the LEGO yet?” two days before Christmas. The list isn’t the problem. Nobody can see what’s already been bought.",
        ],
      },
      {
        heading: "Set it up once, per kid",
        bullets: [
          "Make a separate list for each child (“Mia’s Christmas”, “Leo’s Christmas”) so relatives only see the one they’re shopping for.",
          "Add the exact items — the right LEGO set number, the right size of pajamas — and a note where there’s flexibility (“any LEGO Classic set is fine”).",
          "Include a few small things, so relatives on a budget have something to pick.",
          "Send each grandparent and relative the link for the child they’re buying for.",
        ],
      },
      {
        heading: "Why grandparents get on with it",
        paragraphs: [
          "There’s nothing to install and no account to make. The link opens in the browser they already use, shows pictures and prices, and has one button: “I’ll get this”. If they’d rather ask ChatGPT, they can paste the link and ask what to get under $50.",
        ],
      },
      HOW_IT_WORKS,
    ],
    faq: [
      {
        q: "Will my kids see what’s been bought?",
        a: "No. Claims are hidden from the list owner. Anyone who opens the list as its owner sees it as if nothing was claimed.",
      },
      {
        q: "Can relatives see each other’s picks?",
        a: "They see that an item is taken, and the name the claimer chose to enter, if any — that’s what stops duplicates.",
      },
      {
        q: "What if a relative wants to buy something that isn’t on the list?",
        a: "Nothing stops them. The list is a guide, not a checkout.",
      },
    ],
  },
  {
    slug: "secret-santa-wish-list",
    title: "Secret Santa wish lists: making yours, and finding out what to buy",
    description:
      "Draw names with any Secret Santa tool, then give your Santa a real list: a link to exactly what you’d like, made in a minute with ChatGPT.",
    updated: "2026-12-09",
    sections: [
      {
        heading: "Drawing names is the easy part",
        paragraphs: [
          "Free tools already do the draw well. DrawNames needs no account and includes simple wish lists; Elfster has the most rules (keeping couples apart, avoiding last year’s matches). If your group already uses one, keep it.",
          "What usually goes wrong is the gift: a Santa with a $30 budget and a name, guessing.",
        ],
      },
      {
        heading: "Where WishlistGPT fits",
        bullets: [
          "Make your list where you’re already asking for ideas: “Secret Santa, $30 budget — I like coffee and board games, save three ideas to a list called Secret Santa.”",
          "Each item links to the exact product, with the price, so your Santa can buy it in one click.",
          "Share the link in the exchange’s chat or paste it into your profile on the draw site.",
          "If your Santa uses ChatGPT, they can paste your link and ask it to pick something within the budget.",
        ],
      },
      {
        heading: "When the claim button matters",
        paragraphs: [
          "In a strict Secret Santa only one person buys for you, so marking items matters less. It matters for looser exchanges — family “white elephant” rules, or when two people end up shopping for the same person.",
        ],
      },
    ],
    faq: [
      {
        q: "Does WishlistGPT draw names?",
        a: "No. Use DrawNames, Elfster or any draw tool for that, and share your WishlistGPT list link for the gift itself.",
      },
      {
        q: "Does my Santa need an account?",
        a: "No. They open the link in a browser.",
      },
      {
        q: "Can I set a budget?",
        a: "Ask ChatGPT for ideas within the budget when you build the list; prices are shown on every item.",
      },
    ],
  },
  {
    slug: "small-wedding-gift-list",
    title: "A simple wedding gift list for couples who don’t want a full registry",
    description:
      "For a small wedding or a second celebration, a shareable list of exact gifts — with a way for guests to mark what they’re buying — may be all you need.",
    updated: "2026-12-09",
    sections: [
      {
        heading: "When a full registry is overkill",
        paragraphs: [
          "Full registries offer a lot: cash funds, completion discounts, address collection, thank-you tracking. For a big wedding that’s worth the setup. For a small wedding, an elopement party, a vow renewal or a couple who already has a home, it can be more machinery than the gifts need.",
        ],
      },
      {
        heading: "What a simple list gives you",
        bullets: [
          "Gifts from any store, not one retailer’s catalog.",
          "One link for the invitation or the group chat; guests don’t sign up.",
          "Guests tap “I’ll get this”, so you don’t receive three of the same toaster — and you don’t see who picked what until the day.",
        ],
      },
      {
        heading: "What it doesn’t do",
        bullets: [
          "No cash or honeymoon funds — if those matter, use a full registry.",
          "No checkout or shipping: guests buy on the store’s own site and ship to the address you give them.",
        ],
      },
      HOW_IT_WORKS,
    ],
    faq: [
      {
        q: "Can guests see what others have claimed?",
        a: "Yes — that’s how duplicates are avoided. The couple can’t.",
      },
      {
        q: "Can we use it alongside a registry?",
        a: "Yes, for things your registry’s store doesn’t carry.",
      },
      {
        q: "Does WishlistGPT handle money or shipping?",
        a: "No. Each item links to the store where it’s sold.",
      },
    ],
  },
  {
    slug: "wish-list-no-account",
    title: "A wish list that friends and family can use without an account",
    description:
      "The surest way to lose a giver is to ask them to sign up. A WishlistGPT gift link opens in any browser, and claiming an item takes one tap.",
    updated: "2026-12-09",
    sections: [
      {
        heading: "Why sign-ups break gift lists",
        paragraphs: [
          "Gift-list apps work well for the person making the list. The trouble has always been everyone else: a relative who won’t create an account can’t mark what they’re buying, so they buy blind — and the duplicates come back. That’s why most list apps now offer some kind of guest reservation.",
        ],
      },
      {
        heading: "How it works without an account",
        bullets: [
          "The list owner signs in once, through ChatGPT.",
          "Givers open the gift link in any browser — no app, no email, no password.",
          "“I’ll get this” reserves an item; typing a name is optional and shown only to other givers.",
          "The browser remembers the giver, so they can undo their own claim later. Nobody else can.",
        ],
      },
      HOW_IT_WORKS,
    ],
    faq: [
      {
        q: "What does WishlistGPT store about a giver?",
        a: "Which item they claimed, the name they typed (if any), and a random identifier in a browser cookie so they can undo it. No account, no email.",
      },
      {
        q: "What if the giver switches phones?",
        a: "The claim stays; they just can’t undo it from the new device. The list owner still can’t see it.",
      },
      {
        q: "Can an AI assistant use the link?",
        a: "Yes. The page is readable by assistants, and a machine-readable copy is linked from it.",
      },
    ],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((guide) => guide.slug === slug);
}
