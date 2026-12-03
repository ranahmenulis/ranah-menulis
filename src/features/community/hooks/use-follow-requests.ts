"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  cancelFollowRequest,
  fetchFollowRequestState,
  respondFollowRequest,
  sendFollowRequest,
  type FollowRequestSnapshot,
} from "@/features/community/storage/remote/follow-requests";
import { isUuid } from "@/features/community/storage/remote/row-mapping";
import type { Author } from "@/features/community/types";
import { readSupabasePublicEnv } from "@/lib/env";
import { readViewerNow } from "@/lib/viewer";

type StoreState = {
  requestedIds: readonly string[];
  incomingAuthors: readonly Author[];
  loaded: boolean;
};

const INITIAL: StoreState = { requestedIds: [], incomingAuthors: [], loaded: false };
let state: StoreState = INITIAL;
const listeners = new Set<() => void>();
const changeListeners = new Set<() => void>();
let inFlight: Promise<void> | null = null;

function emit() {
  for (const l of listeners) l();
}

function emitChange() {
  for (const l of changeListeners) l();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function snapshot() {
  return state;
}

/** Subscribes to accepted/declined changes so notifications and follow counts can reload. */
export function subscribeFollowRequestsChanged(listener: () => void) {
  changeListeners.add(listener);
  return () => {
    changeListeners.delete(listener);
  };
}

/** Resets in-memory follow request state (for tests). */
export function resetFollowRequestsStore() {
  state = INITIAL;
  inFlight = null;
  emit();
}

export async function refreshFollowRequests(): Promise<void> {
  if (!readSupabasePublicEnv() || readViewerNow().viewer !== "masuk") {
    if (state !== INITIAL) {
      state = INITIAL;
      emit();
    }
    return;
  }
  if (inFlight) return inFlight;
  inFlight = fetchFollowRequestState()
    .then((next: FollowRequestSnapshot) => {
      state = {
        requestedIds: next.requestedIds,
        incomingAuthors: next.incomingAuthors,
        loaded: true,
      };
      emit();
    })
    .catch(() => {
      // Keep previous snapshot if transient network error occurs.
    })
    .finally(() => {
      inFlight = null;
    });
  return inFlight;
}

/** Sends or cancels a follow request for a private writer, updating UI optimistically. */
export async function toggleFollowRequest(targetId: string): Promise<boolean> {
  const already = state.requestedIds.includes(targetId);
  const prev = state.requestedIds;
  state = {
    ...state,
    requestedIds: already ? prev.filter((id) => id !== targetId) : [...prev, targetId],
  };
  emit();

  if (!isUuid(targetId) || !readSupabasePublicEnv()) return true;

  try {
    if (already) await cancelFollowRequest(targetId);
    else await sendFollowRequest(targetId);
    emitChange();
    return true;
  } catch {
    state = { ...state, requestedIds: prev };
    emit();
    return false;
  }
}

/** Accepts or declines an incoming follow request, updating UI optimistically. */
export async function answerFollowRequest(requesterId: string, accept: boolean): Promise<boolean> {
  const prevIncoming = state.incomingAuthors;
  state = {
    ...state,
    incomingAuthors: prevIncoming.filter((a) => a.id !== requesterId),
  };
  emit();

  try {
    await respondFollowRequest(requesterId, accept);
    emitChange();
    return true;
  } catch {
    state = { ...state, incomingAuthors: prevIncoming };
    emit();
    return false;
  }
}

/** Reactive access to outgoing/incoming follow requests for the signed-in user. */
export function useFollowRequests(enabled = true) {
  const current = useSyncExternalStore(subscribe, snapshot, () => INITIAL);

  useEffect(() => {
    if (!enabled) return;
    void refreshFollowRequests();
    const onFocus = () => void refreshFollowRequests();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [enabled]);

  return current;
}
