/** Gift Launch lives on its own host; middleware.ts maps it onto the /launch routes. */
export const LAUNCH_ORIGIN = "https://launch.wishlistgpt.com";
export const LAUNCH_NAME = "WishlistGPT Gift Launch";

/** Links on these hosts count as the badge. */
export const BADGE_LINK_HOSTS = ["wishlistgpt.com", "www.wishlistgpt.com", "launch.wishlistgpt.com"];

export function launchUrl(path = "/"): string {
  return `${LAUNCH_ORIGIN}${path}`;
}

/** The HTML a shop pastes; `href` is their own product page once they have one. */
export function badgeSnippet(params: { href?: string; dark?: boolean } = {}): string {
  const href = params.href ?? LAUNCH_ORIGIN;
  const src = launchUrl(params.dark ? "/badge-dark.svg" : "/badge.svg");
  return `<a href="${href}" target="_blank"><img src="${src}" alt="Featured on ${LAUNCH_NAME}" width="250" height="56" /></a>`;
}
