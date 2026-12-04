import { cache } from "react";
import { connection } from "next/server";
import { readSupabasePublicEnv } from "@/lib/env";
import { GUEST_SESSION } from "@/lib/auth/session-info";
import { createClient } from "@/lib/supabase/server";
import { isLocale } from "@/lib/i18n/config";
import type { ManagerRole } from "@/lib/roles";
import { emptyAccount, rowToAccount, type ProfileRow } from "./profile-mapping";
import type { SessionSnapshot } from "./session-types";

const GUEST: SessionSnapshot = { session: GUEST_SESSION, account: null };

/** Platform and staff roles in the database, named the way the screens name them. */
const ROLE_NAMES: Record<string, ManagerRole> = {
  administrator: "administrator",
  super_admin: "super-admin",
  organizer: "organizer",
  editor: "editor",
  mentor: "mentor",
  juri: "juri",
};

function withSignupMetadata(
  account: ReturnType<typeof emptyAccount>,
  claims: Record<string, unknown>,
) {
  const meta =
    typeof claims.user_metadata === "object" && claims.user_metadata !== null
      ? (claims.user_metadata as Record<string, unknown>)
      : null;
  if (!meta) return account;
  const locale = !account.prefs.locale && isLocale(meta.locale) ? meta.locale : undefined;
  const termsAcceptedAt =
    !account.prefs.termsAcceptedAt && typeof meta.terms_accepted_at === "string"
      ? meta.terms_accepted_at
      : undefined;
  if (!locale && !termsAcceptedAt) return account;
  return {
    ...account,
    prefs: {
      ...account.prefs,
      ...(locale ? { locale } : {}),
      ...(termsAcceptedAt && !Number.isNaN(Date.parse(termsAcceptedAt)) ? { termsAcceptedAt } : {}),
    },
  };
}

function readRoles(rows: Array<{ role?: unknown }>, suspended: boolean): ManagerRole[] {
  if (suspended) return [];
  return [
    ...new Set(
      rows
        .map((row) => ROLE_NAMES[String(row.role)])
        .filter((role): role is ManagerRole => role !== undefined),
    ),
  ];
}

/**
 * Reads who is signed in for this request (server only; reads the session cookie). The claims are
 * verified, then the profile, platform roles, staff roles, and suspension status are read with the
 * user's own session, so Row Level Security applies. Any problem reads as a visitor.
 */
export const readSession = cache(async (): Promise<SessionSnapshot> => {
  const env = readSupabasePublicEnv();
  if (!env) return GUEST;
  try {
    // Verifying the token reads the clock. Waiting for the request first keeps that read out of
    // prerendering (Next 16 rejects `Date.now()` there); the session is per request anyway.
    await connection();
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    const claims = data?.claims;
    if (!claims?.sub) return GUEST;
    const [profile, roles, staff, suspended] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", claims.sub).maybeSingle(),
      supabase.from("platform_roles").select("role").eq("user_id", claims.sub),
      supabase.from("staff_roles").select("role").eq("user_id", claims.sub),
      supabase.from("account_suspensions").select("user_id").eq("user_id", claims.sub),
    ]);
    const email = typeof claims.email === "string" ? claims.email : "";
    const row = profile.data as ProfileRow | null;
    const base = row
      ? rowToAccount(row, { email, supabaseUrl: env.url.replace(/\/$/, "") })
      : emptyAccount(email);
    const account = withSignupMetadata(base, claims as Record<string, unknown>);
    const isSuspended = Array.isArray(suspended.data) && suspended.data.length > 0;
    const platformRoles = readRoles([...(roles.data ?? []), ...(staff.data ?? [])], isSuspended);
    return {
      session: {
        status: "user",
        userId: claims.sub,
        platformRoles,
        onboarded: Boolean(row?.onboarded_at),
        suspended: isSuspended,
      },
      account,
    };
  } catch {
    return GUEST;
  }
});
