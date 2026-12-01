"use client";

import { useEffect } from "react";
import { studioStore } from "@/features/studio/storage/store";
import type { DocumentStore } from "@/features/studio/storage/document-store";
import { syncOwnWords } from "./board-actions";
import type { LinkedWork } from "./group-model";

/**
 * Copies the reader's word counts from Studio for their linked work (document or book) into the
 * circle when its page is open. Runs in an effect, never while rendering. Words of other members
 * are not touched: each member syncs their own from their device.
 */
export function useCircleSync(
  groupId: string,
  joined: boolean,
  since: string | undefined,
  linkedWork: LinkedWork | undefined,
  store: DocumentStore = studioStore,
  today?: string,
) {
  const workKey = linkedWork ? `${linkedWork.kind}:${linkedWork.id}` : "";
  useEffect(() => {
    if (!joined || !since || !workKey) return;
    let live = true;
    Promise.all([store.history(), store.listSummaries()])
      .then(([history, docs]) => {
        if (live) syncOwnWords(groupId, history, docs, today);
      })
      .catch(() => {
        // A failed read leaves the earlier counts as they were.
      });
    return () => {
      live = false;
    };
  }, [groupId, joined, since, workKey, store, today]);
}
