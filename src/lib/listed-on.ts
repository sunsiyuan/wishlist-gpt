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
  {site: "findly.tools", href: "https://findly.tools/wishlistgpt?utm_source=wishlistgpt", src: "https://findly.tools/badges/findly-tools-badge-light.svg", alt: "Featured on Findly.tools", w: 175, h: 55},
  {site: "easylaunch.dev", href: "https://easylaunch.dev/ai/wishlistgpt", src: "https://easylaunch.dev/badge/easylaunch-badge-light.svg", alt: "Featured on EasyLaunch", w: 188, h: 56},
  {site: "lemonlaunch.dev", href: "https://lemonlaunch.dev/ai/wishlistgpt", src: "https://lemonlaunch.dev/badge/lemonlaunch-badge-light.svg", alt: "Featured on LemonLaunch", w: 188, h: 56},
  {site: "easydofollow.dev", href: "https://easydofollow.dev/ai/wishlistgpt", src: "https://easydofollow.dev/badge/easydofollow-badge-light.svg", alt: "Featured on EasyDoFollow", w: 188, h: 56},
  {site: "skylaun.ch", href: "https://skylaun.ch/ai/wishlistgpt", src: "https://skylaun.ch/badge/skylaunch-badge-light.svg", alt: "Featured on Sky Launch", w: 188, h: 56},
  {site: "wallof.tools", href: "https://wallof.tools/ai/wishlistgpt", src: "https://wallof.tools/badge/toolwall-badge-light.svg", alt: "Featured on Wall of Tools", w: 188, h: 56},
];
