import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "../../lib/supabase/server";
import { isProfileComplete } from "../../lib/profile";
import { getProfileForUser } from "../../server/profiles/store";
import { ensureProfile } from "../../server/profiles/ensure";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const supabase = await createSupabaseServerClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) {
    redirect("/login");
  }

  let profile = await getProfileForUser(supabase, userId);
  if (!profile) {
    // Email-code sign-ins never pass through /auth/callback, so their profile is made here.
    await ensureProfile({ userId });
    profile = await getProfileForUser(supabase, userId);
  }
  if (!isProfileComplete(profile)) {
    redirect("/onboarding");
  }

  return <>{children}</>;
}
