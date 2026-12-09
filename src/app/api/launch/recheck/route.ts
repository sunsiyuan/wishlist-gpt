import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { checkBadge } from "../../../../server/launch/badge";
import { getLaunchBySlug, setBadgeStatus } from "../../../../server/launch/store";

/** POST /api/launch/recheck {slug} — the shop added its badge and wants the dofollow link now. */
export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as { slug?: unknown } | null;
  const launch = typeof body?.slug === "string" ? await getLaunchBySlug(body.slug) : null;
  if (!launch) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (launch.badge_checked_at && Date.now() - Date.parse(launch.badge_checked_at) < 30_000) {
    return NextResponse.json({ badge: launch.badge_status, note: "Checked moments ago — try again in a minute." });
  }
  const status = await checkBadge({ productUrl: launch.product_url, badgeUrl: launch.badge_url });
  if (status === null) {
    return NextResponse.json({ badge: launch.badge_status, note: "We couldn’t reach your shop’s site. Try again later." });
  }
  await setBadgeStatus(launch.id, status);
  if (status !== launch.badge_status) {
    revalidatePath(`/launch/p/${launch.slug}`);
    revalidatePath("/launch");
  }
  return NextResponse.json({ badge: status });
}
