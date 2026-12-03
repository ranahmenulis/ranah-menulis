"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { SessionProvider } from "@/lib/auth/session-context";
import { isLocale, LOCALE_COOKIE, LOCALE_COOKIE_MAX_AGE, type Locale } from "@/lib/i18n/config";
import type { AccountGateway } from "./account-gateway";
import type { AuthGateway } from "./auth-gateway";
import { AuthGatewayProvider } from "./auth-gateway-context";
import { connectLiveAccount, saveAccount } from "./account-store";
import { createLiveAccount } from "./live-account";
import { LiveAccountContext } from "./live-account-context";
import type { SessionSnapshot } from "./session-types";
import { supabaseAccountGateway } from "./supabase-account-gateway";
import { supabaseAuthGateway } from "./supabase-auth-gateway";

function readLocaleCookie(): Locale | null {
  if (typeof document === "undefined") return null;
  for (const part of document.cookie.split(";")) {
    const [rawName, ...rest] = part.trim().split("=");
    if (rawName === LOCALE_COOKIE) {
      const value = decodeURIComponent(rest.join("="));
      return isLocale(value) ? value : null;
    }
  }
  return null;
}

/**
 * Holds the signed-in account the server read, and is the one place that saves changes to it:
 * the screen updates at once, the profile row is written behind it, and a failed write puts the
 * old values back. Mounted once in the root layout, so every screen below sees the same account.
 */
export function AuthProvider({
  snapshot,
  gateway = supabaseAccountGateway,
  auth = supabaseAuthGateway,
  children,
}: {
  snapshot: SessionSnapshot;
  gateway?: AccountGateway;
  /** Sign in, sign up, sign out; the real one unless a test passes its own. */
  auth?: AuthGateway;
  children: ReactNode;
}) {
  const [account, setAccount] = useState(snapshot.account);
  const [seen, setSeen] = useState(snapshot);
  // A fresh server read (after sign-in, sign-out or a refresh) replaces what was held.
  if (seen !== snapshot) {
    setSeen(snapshot);
    setAccount(snapshot.account);
  }

  const latest = useRef(account);
  const userId = snapshot.session.userId;

  useEffect(() => {
    latest.current = account;
  }, [account]);

  useEffect(() => {
    if (!userId) return;
    connectLiveAccount(
      createLiveAccount({
        userId,
        gateway,
        read: () => latest.current,
        write: (next) => {
          latest.current = next;
          setAccount(next);
        },
      }),
    );
    return () => connectLiveAccount(null);
  }, [userId, gateway]);

  // Keep browser locale cookie and DB prefs.locale aligned across devices:
  // - New device (no cookie, DB has locale): populate cookie so subsequent requests & metadata match.
  // - Fresh sign-in/up right after LanguageChoice (cookie set, DB missing): persist cookie to DB.
  useEffect(() => {
    if (!userId) return;
    const current = latest.current;
    if (!current) return;
    const cookieLocale = readLocaleCookie();
    const dbLocale = current.prefs.locale;
    if (!cookieLocale && dbLocale) {
      document.cookie = `${LOCALE_COOKIE}=${dbLocale}; path=/; max-age=${LOCALE_COOKIE_MAX_AGE}; samesite=lax`;
    } else if (cookieLocale && !dbLocale) {
      saveAccount({ prefs: { locale: cookieLocale } });
    }
  }, [userId]);

  return (
    <SessionProvider value={snapshot.session}>
      <AuthGatewayProvider value={auth}>
        <LiveAccountContext.Provider value={account}>{children}</LiveAccountContext.Provider>
      </AuthGatewayProvider>
    </SessionProvider>
  );
}
