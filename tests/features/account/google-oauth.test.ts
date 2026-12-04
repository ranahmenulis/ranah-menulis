import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  buildGoogleAuthorizeUrl,
  GOOGLE_OAUTH_COOKIE,
  hashNonce,
  parseGoogleOAuthCookie,
  pkceChallenge,
  resolveGoogleOAuthOrigin,
  safeEqualText,
} from "@/features/account/google-oauth";

const mockAuth = vi.hoisted(() => ({
  signInWithOAuth: vi.fn(),
  signInWithIdToken: vi.fn(),
}));
const mockProfile = vi.hoisted(() => ({
  data: { onboarded_at: null } as { onboarded_at: string | null } | null,
}));

vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: mockAuth,
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: mockProfile.data }) }) }),
    }),
  }),
}));

import { GET as startGoogleAuth } from "@/app/api/auth/google/route";
import { GET as googleAuthCallback } from "@/app/api/auth/google/callback/route";

const prevId = process.env.GOOGLE_CLIENT_ID;
const prevSecret = process.env.GOOGLE_CLIENT_SECRET;
const prevSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;

beforeEach(() => {
  mockAuth.signInWithOAuth.mockReset();
  mockAuth.signInWithIdToken.mockReset();
  mockProfile.data = { onboarded_at: null };
  delete process.env.GOOGLE_CLIENT_ID;
  delete process.env.GOOGLE_CLIENT_SECRET;
  delete process.env.NEXT_PUBLIC_SITE_URL;
});

afterEach(() => {
  vi.unstubAllGlobals();
  if (prevId === undefined) delete process.env.GOOGLE_CLIENT_ID;
  else process.env.GOOGLE_CLIENT_ID = prevId;
  if (prevSecret === undefined) delete process.env.GOOGLE_CLIENT_SECRET;
  else process.env.GOOGLE_CLIENT_SECRET = prevSecret;
  if (prevSiteUrl === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
  else process.env.NEXT_PUBLIC_SITE_URL = prevSiteUrl;
});

describe("google-oauth helpers", () => {
  it("builds a Google authorize URL with PKCE S256, hashed nonce, and select_account", () => {
    const url = new URL(
      buildGoogleAuthorizeUrl({
        clientId: "cid-123",
        redirectUri: "https://www.ranahmenulis.com/api/auth/google/callback",
        state: "state-abc",
        verifier: "verifier-xyz",
        nonce: "nonce-raw",
      }),
    );
    expect(url.origin + url.pathname).toBe("https://accounts.google.com/o/oauth2/v2/auth");
    expect(url.searchParams.get("client_id")).toBe("cid-123");
    expect(url.searchParams.get("redirect_uri")).toBe(
      "https://www.ranahmenulis.com/api/auth/google/callback",
    );
    expect(url.searchParams.get("code_challenge")).toBe(pkceChallenge("verifier-xyz"));
    expect(url.searchParams.get("code_challenge_method")).toBe("S256");
    expect(url.searchParams.get("nonce")).toBe(hashNonce("nonce-raw"));
    expect(url.searchParams.get("prompt")).toBe("select_account");
    expect(safeEqualText("state-abc", "state-abc")).toBe(true);
    expect(safeEqualText("state-abc", "state-abd")).toBe(false);
    expect(parseGoogleOAuthCookie("not-json")).toBeNull();
  });

  it("canonicalizes apex and vercel alias origins to NEXT_PUBLIC_SITE_URL", () => {
    const siteUrl = "https://www.ranahmenulis.com";
    expect(resolveGoogleOAuthOrigin("https://ranahmenulis.com/api/auth/google", siteUrl)).toBe(
      "https://www.ranahmenulis.com",
    );
    expect(
      resolveGoogleOAuthOrigin("https://ranah-menulis.vercel.app/api/auth/google", siteUrl),
    ).toBe("https://www.ranahmenulis.com");
    expect(resolveGoogleOAuthOrigin("https://www.ranahmenulis.com/api/auth/google", siteUrl)).toBe(
      "https://www.ranahmenulis.com",
    );
    expect(resolveGoogleOAuthOrigin("http://localhost:3000/api/auth/google", siteUrl)).toBe(
      "http://localhost:3000",
    );
    expect(resolveGoogleOAuthOrigin("https://ranahmenulis.com/api/auth/google")).toBe(
      "https://ranahmenulis.com",
    );
  });
});

describe("GET /api/auth/google", () => {
  it("falls back to Supabase OAuth when Google direct credentials are not configured", async () => {
    mockAuth.signInWithOAuth.mockResolvedValue({
      data: { url: "https://example.supabase.co/auth/v1/authorize?provider=google" },
      error: null,
    });
    const req = new NextRequest(
      "https://www.ranahmenulis.com/api/auth/google?next=%2Fstudio&fail=%2Fmasuk&onboarding=1",
    );
    const res = await startGoogleAuth(req);
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe(
      "https://example.supabase.co/auth/v1/authorize?provider=google",
    );
    expect(mockAuth.signInWithOAuth).toHaveBeenCalledWith({
      provider: "google",
      options: {
        redirectTo:
          "https://www.ranahmenulis.com/auth/callback?next=%2Fstudio&fail=%2Fmasuk&onboarding=1",
        queryParams: { prompt: "select_account" },
        skipBrowserRedirect: true,
      },
    });
  });

  it("bounces apex/alias requests to canonical origin before starting Google OAuth", async () => {
    process.env.GOOGLE_CLIENT_ID = "google-client-1";
    process.env.GOOGLE_CLIENT_SECRET = "google-secret-1";
    process.env.NEXT_PUBLIC_SITE_URL = "https://www.ranahmenulis.com";
    const req = new NextRequest(
      "https://ranahmenulis.com/api/auth/google?next=%2Fstudio&fail=%2Fmasuk",
    );
    const res = await startGoogleAuth(req);
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe(
      "https://www.ranahmenulis.com/api/auth/google?next=%2Fstudio&fail=%2Fmasuk",
    );
    expect(res.cookies.get(GOOGLE_OAUTH_COOKIE)).toBeUndefined();
  });

  it("redirects directly to Google and sets an HttpOnly OAuth cookie when configured", async () => {
    process.env.GOOGLE_CLIENT_ID = "google-client-1";
    process.env.GOOGLE_CLIENT_SECRET = "google-secret-1";
    const req = new NextRequest(
      "https://www.ranahmenulis.com/api/auth/google?next=%2Fstudio&fail=%2Fmasuk&onboarding=1",
    );
    const res = await startGoogleAuth(req);
    expect(res.status).toBe(307);
    const location = new URL(res.headers.get("location")!);
    expect(location.origin + location.pathname).toBe(
      "https://accounts.google.com/o/oauth2/v2/auth",
    );
    expect(location.searchParams.get("redirect_uri")).toBe(
      "https://www.ranahmenulis.com/api/auth/google/callback",
    );
    expect(location.searchParams.get("prompt")).toBe("select_account");
    const cookie = res.cookies.get(GOOGLE_OAUTH_COOKIE);
    expect(cookie?.httpOnly).toBe(true);
    const parsed = parseGoogleOAuthCookie(cookie?.value);
    expect(parsed).toMatchObject({
      state: location.searchParams.get("state"),
      next: "/studio",
      fail: "/masuk",
      onboarding: true,
    });
  });
});

describe("GET /api/auth/google/callback", () => {
  it("rejects mismatched state and clears the cookie", async () => {
    process.env.GOOGLE_CLIENT_ID = "google-client-1";
    process.env.GOOGLE_CLIENT_SECRET = "google-secret-1";
    const req = new NextRequest(
      "https://www.ranahmenulis.com/api/auth/google/callback?code=c1&state=wrong",
      {
        headers: {
          cookie: `${GOOGLE_OAUTH_COOKIE}=${encodeURIComponent(
            JSON.stringify({
              state: "expected",
              verifier: "v1",
              nonce: "n1",
              next: "/beranda",
              fail: "/masuk",
              onboarding: true,
            }),
          )}`,
        },
      },
    );
    const res = await googleAuthCallback(req);
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("https://www.ranahmenulis.com/masuk");
    expect(res.cookies.get(GOOGLE_OAUTH_COOKIE)?.maxAge).toBe(0);
    expect(mockAuth.signInWithIdToken).not.toHaveBeenCalled();
  });

  it("exchanges the code, calls signInWithIdToken with raw nonce, and sends new users to /mulai", async () => {
    process.env.GOOGLE_CLIENT_ID = "google-client-1";
    process.env.GOOGLE_CLIENT_SECRET = "google-secret-1";
    const fetchMock = vi.fn(async () => ({
      ok: true,
      json: async () => ({ id_token: "header.payload.sig" }),
    }));
    vi.stubGlobal("fetch", fetchMock);
    mockAuth.signInWithIdToken.mockResolvedValue({ data: { user: { id: "u-1" } }, error: null });
    mockProfile.data = { onboarded_at: null };

    const req = new NextRequest(
      "https://www.ranahmenulis.com/api/auth/google/callback?code=auth-code-1&state=expected",
      {
        headers: {
          cookie: `${GOOGLE_OAUTH_COOKIE}=${encodeURIComponent(
            JSON.stringify({
              state: "expected",
              verifier: "pkce-v1",
              nonce: "raw-nonce-1",
              next: "/studio",
              fail: "/masuk",
              onboarding: true,
            }),
          )}`,
        },
      },
    );
    const res = await googleAuthCallback(req);
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(mockAuth.signInWithIdToken).toHaveBeenCalledWith({
      provider: "google",
      token: "header.payload.sig",
      nonce: "raw-nonce-1",
    });
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("https://www.ranahmenulis.com/mulai?lanjut=%2Fstudio");
    expect(res.cookies.get(GOOGLE_OAUTH_COOKIE)?.maxAge).toBe(0);
  });

  it("sends onboarded users straight to their destination", async () => {
    process.env.GOOGLE_CLIENT_ID = "google-client-1";
    process.env.GOOGLE_CLIENT_SECRET = "google-secret-1";
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => ({ id_token: "header.payload.sig" }),
      })),
    );
    mockAuth.signInWithIdToken.mockResolvedValue({ data: { user: { id: "u-1" } }, error: null });
    mockProfile.data = { onboarded_at: "2026-12-03T00:00:00Z" };

    const req = new NextRequest(
      "https://www.ranahmenulis.com/api/auth/google/callback?code=auth-code-1&state=expected",
      {
        headers: {
          cookie: `${GOOGLE_OAUTH_COOKIE}=${encodeURIComponent(
            JSON.stringify({
              state: "expected",
              verifier: "pkce-v1",
              nonce: "raw-nonce-1",
              next: "/studio",
              fail: "/masuk",
              onboarding: true,
            }),
          )}`,
        },
      },
    );
    const res = await googleAuthCallback(req);
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("https://www.ranahmenulis.com/studio");
  });
});
