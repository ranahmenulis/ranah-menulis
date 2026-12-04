"use client";

import { useMemo, useSyncExternalStore } from "react";
import { ME_ID } from "@/features/community/fixtures/authors";
import { confirmPayment } from "@/features/projects/payment-model";
import {
  readRegistrations,
  settlePayment,
  useRegistrations,
} from "@/features/projects/registration-store";
import {
  confirmRemoteRegistration,
  loadRemoteManagedRegistrations,
} from "@/features/projects/storage/remote/remote-project-maps";
import type { Registration } from "@/features/projects/types";

const listeners = new Set<() => void>();
let remoteList: readonly Registration[] | null = null;
let loadedRemote = false;

function notify() {
  listeners.forEach((l) => l());
}

function ensureRemote() {
  if (loadedRemote) return;
  loadedRemote = true;
  void loadRemoteManagedRegistrations()
    .then((rows) => {
      if (rows === null) return;
      remoteList = rows;
      notify();
    })
    .catch(() => {
      loadedRemote = false;
    });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  ensureRemote();
  return () => {
    listeners.delete(listener);
  };
}

const getRemoteSnapshot = () => remoteList;
const getServerSnapshot = () => null;

/**
 * All registrations visible to an Organizer or Administrator across accounts (via Supabase RLS),
 * falling back to this device's registrations in offline/test mode (FB-UAT-04).
 */
export function useManagedRegistrations(): readonly Registration[] {
  const remote = useSyncExternalStore(subscribe, getRemoteSnapshot, getServerSnapshot);
  const local = useRegistrations();
  return useMemo(() => remote ?? Object.values(local), [remote, local]);
}

/** Registrations visible to an Organizer right now, outside React. */
export function readManagedRegistrations(): readonly Registration[] {
  return remoteList ?? Object.values(readRegistrations());
}

/** Reloads registrations from Supabase (used to reconcile failed writes or refresh state). */
export async function refreshManagedRegistrations(): Promise<void> {
  loadedRemote = true;
  try {
    const rows = await loadRemoteManagedRegistrations();
    if (rows !== null) {
      remoteList = rows;
      notify();
    }
  } catch {
    loadedRemote = false;
  }
}

/**
 * Confirms a participant's pending payment as Organizer/Administrator (PLT-07, FB-UAT-04).
 * Targets the exact `(slug, userId)` row in Supabase when signed in, or falls back to local
 * storage in offline/test mode.
 */
export function confirmManagedPayment(slug: string, now: number, userId?: string): boolean {
  if (remoteList !== null) {
    const target = remoteList.find(
      (r) => r.slug === slug && (userId !== undefined ? (r.userId ?? ME_ID) === userId : true),
    );
    const paid = target ? confirmPayment(target, now, "organizer") : null;
    if (!paid) return false;
    const targetUserId = target?.userId ?? userId ?? ME_ID;
    const paidWithUser: Registration = { ...paid, userId: targetUserId };
    remoteList = remoteList.map((r) =>
      r.slug === slug && (r.userId ?? ME_ID) === targetUserId ? paidWithUser : r,
    );
    notify();
    void confirmRemoteRegistration(slug, targetUserId, paidWithUser)
      .then((ok) => {
        if (!ok) void refreshManagedRegistrations();
      })
      .catch(() => void refreshManagedRegistrations());
    return true;
  }
  return settlePayment(slug, now, "organizer");
}

/** Resets in-memory remote state (for tests). */
export function resetManagedRegistrations() {
  remoteList = null;
  loadedRemote = false;
  notify();
}
