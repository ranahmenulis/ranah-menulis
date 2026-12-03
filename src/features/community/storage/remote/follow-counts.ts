import { registerAuthors } from "@/features/community/post-model";
import type { Author } from "@/features/community/types";
import { readSupabasePublicEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/client";
import { authorFromProfile, isUuid, type ProfileSummaryRow } from "./row-mapping";

export type FollowCounts = {
  followers: number;
  following: number;
};

export type FollowListKind = "followers" | "following";

type FollowCountsRow = {
  user_id: string;
  followers: number;
  following: number;
};

/**
 * Fetches aggregate follower and following counts for the given user UUIDs from Supabase.
 * Returns an empty map when Supabase is not configured or the request fails.
 */
export async function fetchFollowCounts(
  userIds: readonly string[],
): Promise<Map<string, FollowCounts>> {
  const unique = [...new Set(userIds.filter(isUuid))];
  const result = new Map<string, FollowCounts>();
  if (unique.length === 0 || !readSupabasePublicEnv()) return result;

  try {
    const { data, error } = await createClient().rpc("community_follow_counts", {
      p_user_ids: unique,
    });
    if (error || !Array.isArray(data)) return result;
    for (const row of data as FollowCountsRow[]) {
      result.set(row.user_id, {
        followers: Number(row.followers) || 0,
        following: Number(row.following) || 0,
      });
    }
  } catch {
    return result;
  }
  return result;
}

/**
 * Fetches the followers or following profile list for a registered user UUID and registers the
 * returned writers so avatars and handles work immediately.
 */
export async function fetchFollowList(userId: string, kind: FollowListKind): Promise<Author[]> {
  if (!isUuid(userId) || !readSupabasePublicEnv()) return [];
  const { data, error } = await createClient().rpc("community_follow_list", {
    p_user_id: userId,
    p_kind: kind,
  });
  if (error) throw new Error(error.message, { cause: error });
  const authors = ((data ?? []) as ProfileSummaryRow[]).map(authorFromProfile);
  registerAuthors(authors);
  return authors;
}
