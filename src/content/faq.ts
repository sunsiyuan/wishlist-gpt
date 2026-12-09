/**
 * /faq — the product's own facts, written to be quoted. AI assistants answering "which gift-list app…"
 * lean on each product's FAQ page, so every answer here must be true of WishlistGPT today.
 */
export const FAQ_UPDATED = "2026-12-09";

export const FAQ: { section: string; items: { q: string; a: string }[] }[] = [
  {
    section: "What it is",
    items: [
      {
        q: "What is WishlistGPT?",
        a: "A gift-list app that works inside ChatGPT. You make and edit lists by chatting, then share one link per list. Friends and family open the link in any browser and tap “I’ll get this” to reserve a gift, so nobody buys the same thing twice.",
      },
      {
        q: "How much does it cost?",
        a: "It’s free, for list owners and for givers.",
      },
      {
        q: "What can I use it for?",
        a: "Birthdays, Christmas and other holidays, Secret Santa (each person shares their own list), small weddings, and kids’ lists shared with grandparents and relatives. You can keep several named lists, one per person or occasion.",
      },
      {
        q: "Which stores does it work with?",
        a: "Any store. Each item links to the product page where it’s sold; givers buy there. WishlistGPT doesn’t handle payment or shipping.",
      },
    ],
  },
  {
    section: "Making a list",
    items: [
      {
        q: "How do I make a list?",
        a: "Add WishlistGPT to ChatGPT (Plugins → Add → Add custom MCP server, server URL https://wishlistgpt.com/api/mcp) and sign in. Then ask, for example, “start a list called Mia’s Christmas and add the LEGO Classic Medium Creative Brick Box.” ChatGPT adds the product with its photo and price.",
      },
      {
        q: "Can I add a product from a link?",
        a: "Yes. Paste the product link in ChatGPT and ask to save it to a list.",
      },
      {
        q: "Can I add notes, sizes or colors?",
        a: "Yes. Each item can carry the size or color you want and a short note to givers, such as “any LEGO Classic set is fine”. Notes are shown to anyone with the gift link.",
      },
      {
        q: "Can I manage my lists outside ChatGPT?",
        a: "Yes. At wishlistgpt.com/app you can see your lists, copy or turn off a gift link, and remove items.",
      },
    ],
  },
  {
    section: "Giving",
    items: [
      {
        q: "Do the people buying gifts need an account?",
        a: "No. They open the gift link in any browser, with no app and no sign-up, and tap “I’ll get this”. Typing a name is optional; it’s shown only to other givers.",
      },
      {
        q: "Can the person receiving the gifts see what has been claimed?",
        a: "No. Claims are never shown to the list owner — not in ChatGPT, not on the web, and not when they open their own gift link — so gifts stay a surprise.",
      },
      {
        q: "Can givers see what others are buying?",
        a: "They see that an item is taken (and the claimer’s name, if one was entered), which is what prevents duplicate gifts.",
      },
      {
        q: "What if a giver changes their mind?",
        a: "They can undo their claim from the same browser, and the item becomes available again.",
      },
      {
        q: "Can a giver use ChatGPT or another AI assistant?",
        a: "Yes. A giver can paste the gift link into ChatGPT and ask what to get within a budget; gift pages are readable by AI assistants, and each has a machine-readable copy at the same address plus /list.json. With the WishlistGPT plugin connected, ChatGPT can also reserve the item for them.",
      },
    ],
  },
  {
    section: "Privacy",
    items: [
      {
        q: "Who can see my list?",
        a: "Anyone you send the gift link to. Gift pages are kept out of search engines, and you can turn a link off at any time.",
      },
      {
        q: "What does WishlistGPT store about givers?",
        a: "Which item they claimed, the name they typed (if any), and a random identifier in a browser cookie so they can undo it. No account and no email.",
      },
    ],
  },
];
