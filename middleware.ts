import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getSupabaseConfig } from "./src/lib/supabase/config";
import { LAUNCH_ORIGIN } from "./src/lib/launch";

const LAUNCH_HOST = new URL(LAUNCH_ORIGIN).host;
const MAIN_HOSTS = new Set(["wishlistgpt.com", "www.wishlistgpt.com"]);

/**
 * Gift Launch is served from launch.wishlistgpt.com by the /launch routes: on the launch host,
 * pages are rewritten under /launch; on the main host, /launch redirects there so each page has
 * one address. (Its badges are plain files in public/, outside this matcher.)
 */
function launchRouting(request: NextRequest): NextResponse | null {
  const host = (request.headers.get("host") ?? "").toLowerCase();
  const { pathname, search } = request.nextUrl;
  const prefixed = pathname === "/launch" || pathname.startsWith("/launch/");
  if (host === LAUNCH_HOST) {
    // API routes and already-prefixed paths (metadata images) pass through.
    if (prefixed || pathname.startsWith("/api/")) return NextResponse.next();
    return NextResponse.rewrite(new URL(`/launch${pathname === "/" ? "" : pathname}${search}`, request.url));
  }
  if (MAIN_HOSTS.has(host) && prefixed) {
    return NextResponse.redirect(`${LAUNCH_ORIGIN}${pathname.slice("/launch".length) || "/"}${search}`, 308);
  }
  return null;
}

export async function middleware(request: NextRequest) {
  const launch = launchRouting(request);
  if (launch) return launch;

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
