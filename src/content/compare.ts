/**
 * /compare/gift-list-apps — how gift-list apps handle the two things that decide duplicate gifts:
 * whether givers must sign up, and what the list owner can see. Every competitor fact comes from the
 * competitor's own FAQ / help page (listed in SOURCES), checked on COMPARE_CHECKED. Where a page
 * doesn't say, we write "not stated" rather than guess.
 */
export const COMPARE_CHECKED = "2026-12-09";

export type CompareRow = {
  app: string;
  givers: string;
  ownerSees: string;
  notes: string;
};

export const COMPARE_ROWS: CompareRow[] = [
  {
    app: "WishlistGPT",
    givers: "No account. Open the link in any browser and tap “I’ll get this”; a name is optional.",
    ownerSees: "Nothing — claims are never shown to the owner, including on their own gift link.",
    notes: "Lists are made and edited by chatting in ChatGPT. Free.",
  },
  {
    app: "Elfster",
    givers: "No account needed to accept an invitation and take part.",
    ownerSees: "That an item is taken, but not who took it.",
    notes: "Built around Secret Santa name drawing. Free; funded by affiliate commissions and sponsored placements.",
  },
  {
    app: "GiftList",
    givers: "No account needed to mark a gift purchased; the form asks for a name and email.",
    ownerSees: "Purchases can be hidden until a date the owner sets.",
    notes: "Apps for iPhone and Android, Secret Santa, cash funds, and a ChatGPT connection. Free.",
  },
  {
    app: "Giftster",
    givers: "On public lists, guests can mark items purchased without an account (web only); name and email are recorded.",
    ownerSees: "In registry use, the list maker can see who marked an item, for thank-you notes.",
    notes: "Guest shopping works in the browser version, not in the iOS or Android apps.",
  },
  {
    app: "Things To Get Me",
    givers: "Not stated on its FAQ.",
    ownerSees: "Hidden by default; the owner can open a Reveal section to see who ticked what (or disable it).",
    notes: "No sign-up needed to make a list. Free. Apps and browser extensions.",
  },
  {
    app: "GoWish",
    givers: "Not stated on the help page we checked.",
    ownerSees: "Hidden in the owner’s own view, but visible if the owner opens the shared link.",
    notes: "Owners aren’t notified when a wish is reserved.",
  },
];

export const COMPARE_SOURCES: { label: string; url: string }[] = [
  { label: "Elfster — How Elfster works", url: "https://www.elfster.com/how-elfster-works" },
  { label: "GiftList — FAQ", url: "https://giftlist.com/faq" },
  { label: "Giftster — Do I (or my guests) have to sign up?", url: "https://help.giftster.com/article/42-register-to-use-giftster" },
  { label: "Things To Get Me — How it works", url: "https://www.thingstogetme.com/how-it-works" },
  { label: "Things To Get Me — FAQ", url: "https://www.thingstogetme.com/faq" },
  { label: "GoWish — Can the person who created the wishlist see reservations?", url: "https://support.gowish.com/en/articles/9527606-can-the-person-who-created-the-wishlist-see-reservations-themselves" },
];

export const COMPARE_PICKS: { need: string; pick: string }[] = [
  { need: "You plan gifts in ChatGPT already, and want the receiver to see nothing at all", pick: "WishlistGPT" },
  { need: "A Secret Santa draw with exclusions", pick: "Elfster (or DrawNames)" },
  { need: "A wedding or baby registry with cash funds and thank-you tracking", pick: "GiftList or Giftster" },
  { need: "A quick list without making an account yourself", pick: "Things To Get Me" },
];
