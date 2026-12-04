import type { ManagerRole } from "@/lib/roles";

// Plain data, deliberately NOT a client module: the server builds it (`features/account/session.ts`)
// and anything imported from a "use client" file is only an opaque reference on the server.

/**
 * Who is signed in, as the server saw it for this request. Read in the root layout and handed down
 * once, so the first render already knows (no flash of the signed-out view).
 */
export type SessionInfo = {
  status: "guest" | "user";
  userId: string | null;
  /** Platform roles held in the database (Administrator, Super Admin). */
  platformRoles: readonly ManagerRole[];
  /** False while a signed-in user has not finished `/mulai` (`profiles.onboarded_at` is null). */
  onboarded?: boolean;
  /** True while the account has an active row in `account_suspensions` (FB-UAT-06). */
  suspended?: boolean;
};

export const GUEST_SESSION: SessionInfo = { status: "guest", userId: null, platformRoles: [] };
