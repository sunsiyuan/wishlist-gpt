import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getSupabaseConfig } from "./src/lib/supabase/config";

export async function middleware(request: NextRequest) {
  const response = NextResponse.next();
  const { url, key } = getSupabaseConfig();

  const supabase = createServerClient(url, key, {
    cookies: {
      get(name) {
        return request.cookies.get(name)?.value;
      },
      set(name, value, options) {
        response.cookies.set({ name, value, ...options });
      },
      remove(name, options) {
        response.cookies.set({ name, value: "", ...options, maxAge: 0 });
      },
    },
  });

  // Refreshes the Supabase session cookie on every matched request.
  await supabase.auth.getClaims();

  return response;
}

export const config = {
  matcher: [
    "/((?!api/mcp|\\.well-known|_next/static|_next/image|favicon.ico|favicon.png|apple-touch-icon.png|.*\\.svg$|.*\\.png$|.*\\.jpg$|.*\\.jpeg$|.*\\.gif$|.*\\.webp$).*)",
  ],
};
