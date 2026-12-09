/**
 * Directory badges in the homepage "Listed on" row (src/app/components/ListedOn.tsx).
 *
 * These directories give a dofollow link only while their badge is on our site, so a row here is
 * the price of that link. The ledger is growth/backlinks/ledger.tsv. Rules (ported from HaryAI):
 *   - add the badge before submitting, so the site's verifier finds it;
 *   - remove it if the listing turns out nofollow or is rejected;
 *   - judge a listing only by the measured rel on its link to wishlistgpt.com.
 */
export type ListedOnBadge = {
  site: string;
  href: string;
  src: string;
  alt: string;
  w: number;
  h: number;
};

export const LISTED_ON: readonly ListedOnBadge[] = [
  {site: "wallof.tools", href: "https://wallof.tools/ai/wishlistgpt", src: "https://wallof.tools/badge/toolwall-badge-light.svg", alt: "Featured on Wall of Tools", w: 188, h: 56},
];
