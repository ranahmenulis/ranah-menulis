import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { readSupabasePublicEnv } from "@/lib/env";

/**
 * Refreshes the Supabase session when needed (Next.js 16: proxy replaces middleware).
 * Avoids a remote `getUser()` round-trip on every RSC navigation / prefetch when the JWT access
 * token is still valid and not near expiry (FB-3011-29).
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  // Router prefetches do not need to trigger a remote auth round-trip.
  if (
    request.headers.get("next-router-prefetch") === "1" ||
    request.headers.get("purpose") === "prefetch"
  ) {
    return response;
  }

  const env = readSupabasePublicEnv();
  if (!env) return response; // not configured yet

  // Visitors without a Supabase auth cookie have no session to refresh.
  const hasAuthCookie = request.cookies.getAll().some((c) => c.name.startsWith("sb-"));
  if (!hasAuthCookie) return response;

  const supabase = createServerClient(env.url, env.publishableKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (items) => {
        items.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        items.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // Fast local JWT check; only hit remote Auth server when expired or within 5 minutes of expiry.
  const { data } = await supabase.auth.getClaims();
  const exp = typeof data?.claims?.exp === "number" ? data.claims.exp : 0;
  const nowSec = Math.floor(Date.now() / 1000);
  if (!data?.claims?.sub || exp - nowSec < 300) {
    await supabase.auth.getUser();
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
