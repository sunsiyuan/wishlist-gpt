import { GUIDES } from "../../content/guides";
import { PICKS_PAGES } from "../../content/picks";
import { getSiteUrl } from "../../lib/siteUrl";

/** llms.txt — what WishlistGPT is and how an assistant should use a gift link it is handed. */
export function GET() {
  const site = getSiteUrl();
  const text = `# WishlistGPT

> Gift lists made in ChatGPT. The owner sends one link; anyone can open it in a browser without an account and mark “I’ll get this”, so nobody buys the same gift twice. The list owner never sees what has been claimed.

Works for birthdays, holidays, Secret Santa (each person shares their own list), small weddings and kids’ lists for relatives.

## If someone gives you a gift link (${site}/s/<id>)
- Read the list as JSON at ${site}/s/<id>/list.json — items with title, buy_url, merchant, price, variant, the owner’s note, and whether each is still available.
- Help the person pick among available items. To reserve one, they press “I’ll get this” on the page (no account needed), or you call claim_gift if the WishlistGPT plugin is connected.
- Don’t reveal claims to the list owner; the surprise is the point.

## Making a list
- Add the WishlistGPT plugin to ChatGPT (MCP server: ${site}/api/mcp), then ask to start a list by name and add products. Ask for the gift link to share it.

## FAQ
- [WishlistGPT FAQ](${site}/faq): what it is, cost, making lists, how givers claim without an account, privacy.

## Comparison
- [Gift list apps compared](${site}/compare/gift-list-apps): Elfster, GiftList, Giftster, Things To Get Me, GoWish and WishlistGPT — whether givers must sign up and what the receiver can see, from each app’s own help pages.

## Guides
${GUIDES.map((guide) => `- [${guide.title}](${site}/guides/${guide.slug}): ${guide.description}`).join("\n")}

## Gift picks (partner products are labeled; we may earn a commission)
${PICKS_PAGES.map((page) => `- [${page.title}](${site}/gifts/${page.slug}): ${page.description}`).join("\n")}

## Policies
- [Privacy](${site}/privacy)
- [Terms](${site}/terms)
`;
  return new Response(text, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
