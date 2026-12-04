import { NextResponse, type NextRequest } from "next/server";
import {
  GOOGLE_OAUTH_COOKIE,
  parseGoogleOAuthCookie,
  resolveGoogleOAuthOrigin,
  safeEqualText,
} from "@/features/account/google-oauth";
import { internalPath, ONBOARDING_HREF, SIGN_IN_HREF, withNext } from "@/features/account/redirect";
import { readGoogleOAuthEnv, type GoogleOAuthEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

const clearOAuthCookie = (response: NextResponse) => {
  response.cookies.set(GOOGLE_OAUTH_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/api/auth/google",
    maxAge: 0,
  });
  return response;
};

async function exchangeGoogleIdToken(
  code: string,
  verifier: string,
  redirectUri: string,
  google: GoogleOAuthEnv,
): Promise<string | null> {
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: google.clientId,
      client_secret: google.clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
      code_verifier: verifier,
    }),
  });
  if (!tokenRes.ok) return null;
  const tokens = (await tokenRes.json()) as { id_token?: unknown };
  return typeof tokens.id_token === "string" && tokens.id_token ? tokens.id_token : null;
}

async function resolvePostAuthPath(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string | undefined,
  rawNext: string,
  onboarding: boolean,
): Promise<string> {
  const next = internalPath(rawNext, "/beranda");
  const safeDestination = next.split(/[?#]/)[0] === "/" ? "/beranda" : next;
  if (!onboarding || !userId) return safeDestination;
  const profile = await supabase
    .from("profiles")
    .select("onboarded_at")
    .eq("id", userId)
    .maybeSingle();
  if (profile.data?.onboarded_at) return safeDestination;
  return withNext(ONBOARDING_HREF, safeDestination === "/beranda" ? null : safeDestination);
}

/**
 * Completes direct Google OAuth (`FB-0312-18`): verifies the CSRF `state` cookie, exchanges the
 * authorization code with Google for an ID token, and creates a Supabase session via
 * `signInWithIdToken` without exposing `*.supabase.co` on Google's consent screen.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const oauthOrigin = resolveGoogleOAuthOrigin(request.url, process.env.NEXT_PUBLIC_SITE_URL);
  const payload = parseGoogleOAuthCookie(request.cookies.get(GOOGLE_OAUTH_COOKIE)?.value);
  const fallbackFail = internalPath(payload?.fail, SIGN_IN_HREF);
  const failRedirect = () =>
    clearOAuthCookie(NextResponse.redirect(`${oauthOrigin}${fallbackFail}`));

  const google = readGoogleOAuthEnv();
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  if (
    !google ||
    !payload ||
    searchParams.get("error") ||
    !code ||
    !state ||
    !safeEqualText(state, payload.state)
  ) {
    return failRedirect();
  }

  try {
    const idToken = await exchangeGoogleIdToken(
      code,
      payload.verifier,
      `${oauthOrigin}/api/auth/google/callback`,
      google,
    );
    if (!idToken) return failRedirect();

    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithIdToken({
      provider: "google",
      token: idToken,
      nonce: payload.nonce,
    });
    if (error) return failRedirect();

    const destination = await resolvePostAuthPath(
      supabase,
      data.user?.id,
      payload.next,
      payload.onboarding,
    );
    return clearOAuthCookie(NextResponse.redirect(`${oauthOrigin}${destination}`));
  } catch {
    return failRedirect();
  }
}
