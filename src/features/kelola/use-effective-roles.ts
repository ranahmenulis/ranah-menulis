"use client";

import { useMemo } from "react";
import { readSessionNow, useSession } from "@/lib/auth/session-context";
import { useRoles, useViewer, readViewerNow } from "@/lib/viewer";
import { NO_ROLES, type ManagerRole } from "@/lib/roles";
import { ME_ID } from "./identity";
import { effectiveRoles } from "./admin/role-rules";
import { roleGrants, suspensions, useRoleGrants, useSuspensions } from "./admin/role-store";

/**
 * The management roles of the signed-in account. With a real session (`AuthProvider`), roles come
 * exclusively from the server-verified session (platform_roles + staff_roles, already cleared when
 * suspended) so stale localStorage grants from an earlier session on the same browser can never
 * leak into another account. Without a session provider (isolated component tests), falls back to
 * the local device role store and test viewer roles.
 */
export function useEffectiveRoles(): readonly ManagerRole[] {
  const session = useSession();
  const dev = useRoles();
  const viewer = useViewer();
  const grants = useRoleGrants();
  const suspended = useSuspensions();
  return useMemo(() => {
    if (session) return session.status === "user" ? session.platformRoles : NO_ROLES;
    return effectiveRoles(dev, grants, suspended, ME_ID, viewer === "tamu");
  }, [session, dev, grants, suspended, viewer]);
}

/** The same, read at the moment a button is pressed (an action must not trust what it rendered). */
export function readEffectiveRoles(): readonly ManagerRole[] {
  const session = readSessionNow();
  if (session) return session.status === "user" ? session.platformRoles : NO_ROLES;
  const { viewer, roles } = readViewerNow();
  return effectiveRoles(roles, roleGrants.read(), suspensions.read(), ME_ID, viewer === "tamu");
}
