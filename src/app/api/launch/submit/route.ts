import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { badgeSnippet, launchUrl } from "../../../../lib/launch";
import { sendTelegramText } from "../../../../server/feedback/notify";
import { rehostImage, toSafeRemoteUrl } from "../../../../server/items/imageIngest";
import { bareHost, checkBadge, fetchPage } from "../../../../server/launch/badge";
import { countLaunchesForHost, getLaunchByProductUrl, insertLaunch, slugTaken } from "../../../../server/launch/store";
import { trackBestEffort } from "../../../../server/tracking/trackBestEffort";

const MAX_PER_SHOP = 5;

function fail(error: string, status = 400) {
  return NextResponse.json({ error }, { status });
}

/** Tracking parameters and fragments don't make a different product. */
function normalizeProductUrl(url: URL): string {
  const clean = new URL(url.toString());
  clean.hash = "";
  for (const key of [...clean.searchParams.keys()]) {
    if (/^(utm_|fbclid|gclid|ref$|sca_ref)/i.test(key)) clean.searchParams.delete(key);
  }
  return clean.toString().replace(/\/$/, "");
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70)
    .replace(/-+$/, "");
}

async function freeSlug(base: string): Promise<string> {
  const root = base || "gift";
  for (let n = 1; n <= 9; n += 1) {
    const slug = n === 1 ? root : `${root}-${n}`;
    if (!(await slugTaken(slug))) return slug;
  }
  return `${root}-${crypto.randomUUID().slice(0, 6)}`;
}

/** POST /api/launch/submit — a shop lists one product on Gift Launch; published right away. */
export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const field = (key: string, max: number) => (typeof body?.[key] === "string" ? (body[key] as string).trim().slice(0, max) : "");
  if (field("company_site", 200)) return NextResponse.json({ ok: true }); // honeypot

  const brand = field("brand", 80);
  const name = field("name", 100);
  const price = field("price", 40);
  const giftFor = field("gift_for", 200);
  const description = field("description", 1000);
  const email = field("email", 200);
  const badgeUrlRaw = field("badge_url", 500);
  if (brand.length < 2 || name.length < 3) return fail("Add your shop name and the product name.");
  if (!/\d/.test(price)) return fail("Add the price, e.g. $49.");
  if (giftFor.length < 10) return fail("Say who it’s a good gift for, in a few words.");
  if (description.length < 80) return fail("The description needs at least 80 characters: what it is and why it makes a good gift.");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return fail("Add an email we can reach you at.");

  const productUrl = toSafeRemoteUrl(field("product_url", 500));
  if (!productUrl) return fail("The product link must be a public https:// URL.");
  const imageSource = field("image_url", 1000);
  const normalizedUrl = normalizeProductUrl(productUrl);
  const shopHost = bareHost(productUrl.hostname);

  const existing = await getLaunchByProductUrl(normalizedUrl);
  if (existing) {
    return fail(`This product is already listed: ${launchUrl(`/p/${existing.slug}`)} — use “Check badge again” there.`, 409);
  }
  if ((await countLaunchesForHost(shopHost)) >= MAX_PER_SHOP) {
    return fail(`Each shop can list up to ${MAX_PER_SHOP} products.`, 429);
  }

  const page = await fetchPage(productUrl);
  if (!page || page.status === 404 || page.status === 410 || page.status >= 500) {
    return fail(`We couldn’t open the product page${page ? ` (HTTP ${page.status})` : ""}. Check the link.`);
  }

  const id = crypto.randomUUID();
  const imageUrl = imageSource ? await rehostImage({ objectPathBase: `launch/${id}`, imageUrl: imageSource }) : null;
  if (!imageUrl) return fail("We couldn’t download the image. Use a direct https link to a JPG, PNG or WebP under 12 MB.");

  const badgeUrl = badgeUrlRaw ? toSafeRemoteUrl(badgeUrlRaw)?.toString() ?? null : null;
  const badgeStatus = (await checkBadge({ productUrl: normalizedUrl, badgeUrl })) ?? "missing";
  const slug = await freeSlug(slugify(name.toLowerCase().includes(brand.toLowerCase()) ? name : `${brand} ${name}`));

  await insertLaunch({
    id,
    slug,
    name,
    brand,
    product_url: normalizedUrl,
    buy_url: null,
    shop_host: shopHost,
    image_url: imageUrl,
    price,
    gift_for: giftFor,
    description,
    email,
    badge_url: badgeUrl,
    badge_status: badgeStatus,
    badge_checked_at: new Date().toISOString(),
  });
  revalidatePath("/launch");

  const pageUrl = launchUrl(`/p/${slug}`);
  await sendTelegramText(
    ["WishlistGPT — Gift Launch submission", `${brand} · ${name} · ${price}`, `page: ${pageUrl}`, `shop: ${normalizedUrl}`, `badge: ${badgeStatus}`, `email: ${email}`].join("\n"),
  ).catch(() => undefined);
  trackBestEffort({
    event_name: "web.launch.submit",
    user_id: null,
    share_id: null,
    client_id: null,
    meta: { request_id: crypto.randomUUID(), x_vercel_id: request.headers.get("x-vercel-id"), shop: shopHost, badge: badgeStatus },
  });
  return NextResponse.json({ ok: true, url: pageUrl, badge: badgeStatus, snippet: badgeSnippet({ href: pageUrl }) });
}
