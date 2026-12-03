"use client";

import { useEffect, useRef, useState } from "react";
import { subscribeFollowRequestsChanged } from "@/features/community/hooks/use-follow-requests";
import {
  fetchFollowCounts,
  type FollowCounts,
} from "@/features/community/storage/remote/follow-counts";
import { isUuid } from "@/features/community/storage/remote/row-mapping";
import { accountSession } from "@/features/studio/storage/store";
import { readSupabasePublicEnv } from "@/lib/env";

type LoadedCounts = FollowCounts & {
  key: string;
  atFollowing: boolean;
};

/**
 * Loads live follower/following counts from Supabase for either the signed-in user's own profile
 * or another registered writer's UUID profile, adjusting the other writer's follower count
 * optimistically when the reader toggles Follow.
 */
export function useFollowCounts({
  authorId,
  own,
  ready,
  isFollowingNow,
}: {
  authorId: string | undefined;
  own: boolean;
  ready: boolean;
  isFollowingNow: boolean;
}): FollowCounts | null {
  const [loaded, setLoaded] = useState<LoadedCounts | null>(null);
  const followingRef = useRef(isFollowingNow);

  useEffect(() => {
    followingRef.current = isFollowingNow;
  }, [isFollowingNow]);

  const targetKey =
    ready && authorId && (own || isUuid(authorId)) ? `${own ? "own" : "other"}:${authorId}` : null;

  useEffect(() => {
    if (!targetKey || !authorId || !readSupabasePublicEnv()) return;
    let cancelled = false;

    async function load() {
      const targetId = own ? (await accountSession())?.userId : authorId;
      if (!targetId || !isUuid(targetId) || cancelled) return;
      const countsMap = await fetchFollowCounts([targetId]);
      if (cancelled) return;
      const counts = countsMap.get(targetId);
      if (!counts) return;
      setLoaded({
        key: targetKey!,
        followers: counts.followers,
        following: counts.following,
        atFollowing: followingRef.current,
      });
    }

    void load();
    const unsub = subscribeFollowRequestsChanged(() => void load());
    return () => {
      cancelled = true;
      unsub();
    };
  }, [targetKey, authorId, own]);

  if (!targetKey || loaded?.key !== targetKey) return null;
  if (own) return { followers: loaded.followers, following: loaded.following };
  const delta = (isFollowingNow ? 1 : 0) - (loaded.atFollowing ? 1 : 0);
  return {
    followers: Math.max(0, loaded.followers + delta),
    following: loaded.following,
  };
}
