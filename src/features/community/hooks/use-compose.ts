"use client";

import { useCallback, useEffect, useReducer, useState } from "react";
import { readSessionNow } from "@/lib/auth/session-context";
import {
  canPublish,
  canSaveDraft,
  composeReducer,
  initialCompose,
  publicBlocks,
  toStored,
  type ComposeState,
} from "../compose-state";
import { canEditPost } from "../post-model";
import type { PostStore, StoredPost } from "../storage/post-store";

export type ComposeLoad = "loading" | "ready" | "missing" | "expired" | "error";

const snapshot = (s: ComposeState) =>
  JSON.stringify([s.title.trim(), publicBlocks(s), s.image?.src ?? null, s.image?.alt ?? null]);

/**
 * State and actions of the compose screen. A draft is a post kept on this device with whatever is
 * filled in; publishing writes the same record as "published". Nothing is autosaved: the author
 * decides when a draft exists (the bar says "Simpan sebagai draf").
 */
export function useCompose(store: PostStore, draftId: string | null) {
  const [state, dispatch] = useReducer(composeReducer, initialCompose);
  const [load, setLoad] = useState<ComposeLoad>(draftId ? "loading" : "ready");
  const [saved, setSaved] = useState(() => snapshot(initialCompose));
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<"publish" | "draft" | null>(null);
  const [done, setDone] = useState<StoredPost | null>(null);
  // With cacheComponents a visited /tulis stays mounted but hidden. Once a post is published, the
  // next visit must start a fresh form instead of showing the old success screen (FB-0112-13).
  // Effects are torn down while the page is hidden, so the cleanup resets it then.
  useEffect(() => {
    if (!done) return;
    return () => {
      setDone(null);
      setFailed(null);
      dispatch({ type: "reset" });
      setSaved(snapshot(initialCompose));
    };
  }, [done]);

  useEffect(() => {
    if (!draftId) return;
    let cancelled = false;
    store
      .getPost(draftId)
      .then((post) => {
        if (cancelled) return;
        if (!post) return setLoad("missing");
        if (post.status === "published" && !canEditPost(post, Date.now())) {
          return setLoad("expired");
        }
        dispatch({ type: "load", post });
        setSaved(snapshot(composeReducer(initialCompose, { type: "load", post })));
        setLoad("ready");
      })
      .catch(() => !cancelled && setLoad("error"));
    return () => {
      cancelled = true;
    };
  }, [store, draftId]);

  const write = useCallback(
    async (status: StoredPost["status"]) => {
      if (readSessionNow()?.suspended) {
        setFailed(status === "draft" ? "draft" : "publish");
        return null;
      }
      setBusy(true);
      setFailed(null);
      const id = state.draftId ?? crypto.randomUUID();
      const post = toStored(state, id, status, Date.now());
      try {
        await store.putPost(post);
      } catch {
        setFailed(status === "draft" ? "draft" : "publish");
        return null;
      } finally {
        setBusy(false);
      }
      dispatch({ type: "saved", draftId: id });
      return post;
    },
    [state, store],
  );

  const saveDraft = useCallback(async () => {
    const post = await write("draft");
    if (!post) return false;
    setSaved(snapshot(state));
    // The address now names the draft, so a reload or a shared tab reopens it.
    window.history.replaceState(null, "", `/tulis/${post.id}`);
    return true;
  }, [state, write]);

  const publish = useCallback(async () => {
    if (!canPublish(state)) return;
    if (
      state.editingPublished &&
      !canEditPost(
        { status: "published", publishedAt: state.editingPublished.publishedAt },
        Date.now(),
      )
    ) {
      setLoad("expired");
      return;
    }
    const post = await write("published");
    if (post) setDone(post);
  }, [state, write]);

  return {
    state,
    dispatch,
    load,
    busy,
    failed,
    done,
    dirty: canSaveDraft(state) && snapshot(state) !== saved,
    saveDraft,
    publish,
  };
}
