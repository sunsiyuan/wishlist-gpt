import "server-only";

import { supabaseAdminFetch } from "../supabase/admin";
import { DEFAULT_PROFILE_CONTEXT, POLICY_VERSION } from "../../lib/profile";

/** First name from an OAuth identity (Google sets given_name / full_name), if any. */
export function firstNameFromMetadata(metadata: Record<string, unknown> | undefined): string | null {
  const given = typeof metadata?.given_name === "string" ? metadata.given_name : null;
  const full = typeof metadata?.full_name === "string" ? metadata.full_name : null;
  const name = (given ?? full?.split(/\s+/)[0] ?? "").trim();
  return name ? name.slice(0, 40) : null;
}

/**
 * Create the user's profile if it doesn't exist yet (no-op otherwise). Every sign-in path ends up
 * here, so nobody lands on a half-made account. The nickname is how givers see the list's owner
 * ("from Anna"); without a real name it stays the placeholder, which the gift page hides.
 */
export async function ensureProfile(params: { userId: string; nickname?: string | null }): Promise<void> {
  const response = await supabaseAdminFetch("/rest/v1/profiles?on_conflict=user_id", {
    method: "POST",
    headers: { Prefer: "resolution=ignore-duplicates,return=minimal" },
    body: JSON.stringify({
      user_id: params.userId,
      preferred_language: DEFAULT_PROFILE_CONTEXT.preferred_language,
      accepted_at: new Date().toISOString(),
      policy_version: POLICY_VERSION,
      nickname: params.nickname || "Nickname",
    }),
  });
  if (!response.ok) {
    console.error("[profiles] ensureProfile failed", { user_id: params.userId, status: response.status });
  }
}
