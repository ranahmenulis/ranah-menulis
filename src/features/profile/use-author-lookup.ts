"use client";

import { useEffect, useState } from "react";
import { useAccount } from "@/features/account/account-store";
import { authorByHandle } from "@/features/community/post-model";
import { lookupAuthorByHandle } from "@/features/community/storage/remote/author-lookup";

/**
 * Looks a writer up by username when the page's posts are loaded and none of them is by that
 * writer, so a profile with no public post (or a private one) still opens. "looking" until the
 * lookup for this handle has finished; the found writer is registered for `authorByHandle`.
 */
export function useAuthorLookup(handle: string, ready: boolean): "looking" | "done" {
  const account = useAccount();
  const [doneFor, setDoneFor] = useState<string | null>(null);
  const known = Boolean(authorByHandle(handle, account));
  const needed = ready && !known && doneFor !== handle;

  useEffect(() => {
    if (!needed) return;
    let live = true;
    void lookupAuthorByHandle(handle).then(() => {
      if (live) setDoneFor(handle);
    });
    return () => {
      live = false;
    };
  }, [needed, handle]);

  return needed ? "looking" : "done";
}
