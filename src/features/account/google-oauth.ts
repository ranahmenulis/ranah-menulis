import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

export const GOOGLE_OAUTH_COOKIE = "rm_google_oauth";
export const GOOGLE_OAUTH_MAX_AGE = 600;

export type GoogleOAuthCookiePayload = {
  state: string;
  verifier: string;
  nonce: string;
  next: string;
  fail: string;
  onboarding: boolean;
};

export function createGoogleOAuthSecrets(): { state: string; verifier: string; nonce: string } {
  return {
    state: randomBytes(24).toString("base64url"),
    verifier: randomBytes(32).toString("base64url"),
    nonce: randomBytes(24).toString("base64url"),
  };
}

/** RFC 7636 S256 code_challenge from a PKCE code_verifier. */
export function pkceChallenge(verifier: string): string {
  return createHash("sha256").update(verifier).digest("base64url");
}

/** Supabase `signInWithIdToken` compares `sha256_hex(rawNonce)` against the ID token's `nonce`. */
export function hashNonce(rawNonce: string): string {
  return createHash("sha256").update(rawNonce).digest("hex");
}

export function buildGoogleAuthorizeUrl({
  clientId,
  redirectUri,
  state,
  verifier,
  nonce,
}: {
  clientId: string;
  redirectUri: string;
  state: string;
  verifier: string;
  nonce: string;
}): string {
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "openid email profile");
  url.searchParams.set("state", state);
  url.searchParams.set("code_challenge", pkceChallenge(verifier));
  url.searchParams.set("code_challenge_method", "S256");
  url.searchParams.set("nonce", hashNonce(nonce));
  url.searchParams.set("prompt", "select_account");
  return url.toString();
}

export function safeEqualText(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export function parseGoogleOAuthCookie(raw: string | undefined): GoogleOAuthCookiePayload | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<GoogleOAuthCookiePayload>;
    if (
      typeof parsed.state !== "string" ||
      typeof parsed.verifier !== "string" ||
      typeof parsed.nonce !== "string" ||
      typeof parsed.next !== "string" ||
      typeof parsed.fail !== "string" ||
      typeof parsed.onboarding !== "boolean"
    ) {
      return null;
    }
    if (!parsed.state || !parsed.verifier || !parsed.nonce) return null;
    return parsed as GoogleOAuthCookiePayload;
  } catch {
    return null;
  }
}
