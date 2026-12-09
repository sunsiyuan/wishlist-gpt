import "server-only";

import { revalidatePath } from "next/cache";
import { checkBadge } from "./badge";
import { listLaunches, setBadgeStatus } from "./store";

/** Daily: re-check every badge, so taking it down turns our link back to nofollow. */
export async function recheckAllBadges(): Promise<{ checked: number; changed: number; unreachable: number }> {
  const launches = await listLaunches(1000);
  let changed = 0;
  let unreachable = 0;
  for (const launch of launches) {
    const status = await checkBadge({ productUrl: launch.product_url, badgeUrl: launch.badge_url });
    if (status === null) {
      unreachable += 1;
      continue;
    }
    await setBadgeStatus(launch.id, status);
    if (status !== launch.badge_status) {
      changed += 1;
      revalidatePath(`/launch/p/${launch.slug}`);
    }
  }
  if (changed) revalidatePath("/launch");
  return { checked: launches.length, changed, unreachable };
}
