"use client";

import { useCallback, useEffect, useState } from "react";
import { loadClassParticipants, loadParticipantCounts } from "./storage/remote-roster";

export type ClassParticipants =
  | { status: "loading" }
  | { status: "error"; reload: () => void }
  /** `ids` is null when there is no account session: only this device's registration is known. */
  | { status: "ready"; ids: string[] | null };

/** Who is registered in a class, read from the account. A failed read is an error, not an empty class. */
export function useClassParticipants(slug: string): ClassParticipants {
  const [state, setState] = useState<{ slug: string; result: ClassParticipants } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  useEffect(() => {
    let live = true;
    loadClassParticipants(slug)
      .then((ids) => live && setState({ slug, result: { status: "ready", ids } }))
      .catch(() => live && setState({ slug, result: { status: "error", reload } }));
    return () => {
      live = false;
    };
  }, [slug, attempt, reload]);

  return state?.slug === slug ? state.result : { status: "loading" };
}

/**
 * Registered participants per class for the class list. Null while loading, when it failed, or
 * without a session: the list then falls back to this device's own registration.
 */
export function useParticipantCounts(slugs: readonly string[]): Record<string, number> | null {
  const key = slugs.toSorted().join("\0");
  const [state, setState] = useState<{ key: string; counts: Record<string, number> | null } | null>(
    null,
  );

  useEffect(() => {
    let live = true;
    loadParticipantCounts(key === "" ? [] : key.split("\0"))
      .then((counts) => live && setState({ key, counts }))
      .catch(() => live && setState({ key, counts: null }));
    return () => {
      live = false;
    };
  }, [key]);

  return state?.key === key ? state.counts : null;
}
