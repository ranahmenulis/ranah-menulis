import { NextResponse, type NextRequest } from "next/server";
import {
  buildGoogleAuthorizeUrl,
  createGoogleOAuthSecrets,
  GOOGLE_OAUTH_COOKIE,
  GOOGLE_OAUTH_MAX_AGE,
  resolveGoogleOAuthOrigin,
} from "@/features/account/google-oauth";
import { internalPath, SIGN_IN_HREF } from "@/features/account/redirect";
import { readGoogleOAuthEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

/**
 * Starts Google OAuth directly on the app's own domain (`FB-0312-18`) when `GOOGLE_CLIENT_ID` and
 * `GOOGLE_CLIENT_SECRET` are configured, so Google's consent screen shows the app's domain instead
 * of `*.supabase.co`. Falls back to Supabase's hosted OAuth flow when those env vars are absent.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin, protocol } = new URL(request.url);
  const oauthOrigin = resolveGoogleOAuthOrigin(request.url, process.env.NEXT_PUBLIC_SITE_URL);
  const rawNext = internalPath(searchParams.get("next"), "/beranda");
  const next = rawNext.split(/[?#]/)[0] === "/" ? "/beranda" : rawNext;
  const fail = internalPath(searchParams.get("fail"), SIGN_IN_HREF);
  const onboarding = searchParams.get("onboarding") === "1";

  const google = readGoogleOAuthEnv();
  if (google) {
    // If the user landed on an alias (e.g. apex ranahmenulis.com), bounce to the canonical origin
    // first so the HttpOnly OAuth state cookie is set on the exact same host Google calls back.
    if (oauthOrigin !== origin) {
      const canonicalStart = new URL("/api/auth/google", oauthOrigin);
      canonicalStart.search = searchParams.toString();
      return NextResponse.redirect(canonicalStart);
    }
    const { state, verifier, nonce } = createGoogleOAuthSecrets();
    const redirectUri = `${oauthOrigin}/api/auth/google/callback`;
    const authUrl = buildGoogleAuthorizeUrl({
      clientId: google.clientId,
      redirectUri,
      state,
      verifier,
      nonce,
    });
    const response = NextResponse.redirect(authUrl);
    response.cookies.set(
      GOOGLE_OAUTH_COOKIE,
      JSON.stringify({ state, verifier, nonce, next, fail, onboarding }),
      {
        httpOnly: true,
        sameSite: "lax",
        secure: protocol === "https:",
        path: "/api/auth/google",
        maxAge: GOOGLE_OAUTH_MAX_AGE,
      },
    );
    return response;
  }

  try {
    const supabase = await createClient();
    const callbackUrl = new URL("/auth/callback", origin);
    callbackUrl.searchParams.set("next", next);
    callbackUrl.searchParams.set("fail", fail);
    if (onboarding) callbackUrl.searchParams.set("onboarding", "1");
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: callbackUrl.toString(),
        queryParams: { prompt: "select_account" },
        skipBrowserRedirect: true,
      },
    });
    if (error || !data?.url) return NextResponse.redirect(`${origin}${fail}`);
    return NextResponse.redirect(data.url);
  } catch {
    return NextResponse.redirect(`${origin}${fail}`);
  }
}
