"use client";

import { useSyncExternalStore } from "react";

/**
 * A small list kept in localStorage and read through `useSyncExternalStore`, until the backend
 * exists. The raw text is parsed once per stored value, so the list keeps its identity between
 * renders. When localStorage refuses a write the value is kept in memory, so the screen still
 * shows what was saved. `initial` is what an untouched store holds; once anything is written the
 * saved list wins, even when it is empty.
 */
export type RemoteListSync<T> = {
  /** Returns null when no signed-in session is active (keep localStorage). */
  load: () => Promise<readonly T[] | null>;
  save: (next: readonly T[], prev: readonly T[]) => Promise<void>;
};

export function createLocalListStore<T>(
  key: string,
  isItem: (value: unknown) => value is T,
  initial: readonly T[] = [],
  remote?: RemoteListSync<T>,
) {
  const NONE: readonly T[] = [];
  const listeners = new Set<() => void>();
  let fallback: string | null = null;
  let cached: { raw: string | null; items: readonly T[] } | null = null;
  let remoteItems: readonly T[] | null = null;
  let loadedRemote = false;
  /** True once the list no longer waits on the server: no remote, or its first load finished. */
  let settled = !remote;

  function settle() {
    if (settled) return;
    settled = true;
    listeners.forEach((l) => l());
  }

  function snapshot(): string | null {
    try {
      return fallback ?? window.localStorage.getItem(key);
    } catch {
      return fallback;
    }
  }

  /** Anything that is not a well-formed item is dropped, so old or edited data cannot break a page. */
  function parse(raw: string | null): readonly T[] {
    if (raw === null) return initial.length === 0 ? NONE : initial;
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (!Array.isArray(parsed)) return NONE;
      const items = parsed.filter(isItem);
      return items.length === 0 ? NONE : items;
    } catch {
      return NONE;
    }
  }

  function read(): readonly T[] {
    if (remoteItems !== null) return remoteItems;
    const raw = snapshot();
    if (!cached || cached.raw !== raw) cached = { raw, items: parse(raw) };
    return cached.items;
  }

  function ensureRemote() {
    if (!remote || loadedRemote) return;
    loadedRemote = true;
    void remote
      .load()
      .then((items) => {
        if (items !== null) remoteItems = items;
        settled = true;
        listeners.forEach((l) => l());
      })
      .catch(() => {
        loadedRemote = false;
        settle();
      });
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    ensureRemote();
    const onStorage = (e: StorageEvent) => (e.key === key || e.key === null) && listener();
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  }

  function write(items: readonly T[]) {
    if (remote && remoteItems !== null) {
      const prev = remoteItems;
      remoteItems = items;
      listeners.forEach((l) => l());
      void remote.save(items, prev).catch(() => undefined);
      return;
    }
    const prev = read();
    const raw = JSON.stringify(items);
    try {
      window.localStorage.setItem(key, raw);
      fallback = null;
    } catch {
      fallback = raw;
    }
    listeners.forEach((l) => l());
    // Even when no screen has subscribed to load `remoteItems` yet (e.g. submitting a bug report
    // from a regular page before Admin mounts `useBugReports`), persist the diff remotely.
    if (remote) {
      void remote.save(items, prev).catch(() => undefined);
    }
  }

  async function refresh() {
    if (!remote) return;
    loadedRemote = true;
    try {
      const items = await remote.load();
      if (items !== null) remoteItems = items;
      settled = true;
      listeners.forEach((l) => l());
    } catch {
      loadedRemote = false;
      settle();
    }
  }

  return {
    /** The list now, outside React (button handlers and tests). */
    read,
    write,
    refresh,
    use: () => useSyncExternalStore(subscribe, read, () => (initial.length === 0 ? NONE : initial)),
    /** Whether the server copy has been read (or there is none), outside React. */
    isSettled: () => settled,
    /** Whether the server copy has been read, so "not found" can be told apart from "still loading". */
    useSettled: () =>
      useSyncExternalStore(
        subscribe,
        () => settled,
        () => !remote,
      ),
    /** Forget everything, including the in-memory copy (tests). */
    reset() {
      fallback = null;
      cached = null;
      remoteItems = null;
      loadedRemote = false;
      settled = !remote;
      try {
        window.localStorage.removeItem(key);
      } catch {}
      listeners.forEach((l) => l());
    },
  };
}
