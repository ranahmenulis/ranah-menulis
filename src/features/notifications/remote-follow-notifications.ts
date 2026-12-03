import { registerAuthors } from "@/features/community/post-model";
import {
  authorFromProfile,
  isUuid,
  PROFILE_SUMMARY_COLUMNS,
  type ProfileSummaryRow,
} from "@/features/community/storage/remote/row-mapping";
import { accountSession } from "@/features/studio/storage/store";
import { profileHref } from "@/features/profile/profile-href";
import { readSupabasePublicEnv } from "@/lib/env";
import type { Notification } from "./types";

type UserNotificationRow = {
  id: string;
  actor_id: string;
  kind: "follow" | "follow_request" | "follow_accepted";
  created_at: string;
};

const MESSAGE_FOR_KIND: Record<
  UserNotificationRow["kind"],
  { key: string; fallback: string; prefix: string }
> = {
  follow: { key: "followed", fallback: "mulai mengikutimu.", prefix: "follow" },
  follow_request: {
    key: "followRequest",
    fallback: "meminta untuk mengikutimu.",
    prefix: "follow-request",
  },
  follow_accepted: {
    key: "followAccepted",
    fallback: "menerima permintaan mengikutimu.",
    prefix: "follow-accepted",
  },
};

/**
 * Loads follow, follow-request, and follow-accepted notifications addressed to the signed-in user
 * from `public.user_notifications`, registering actor profiles for avatars and profile links.
 */
export async function fetchFollowNotifications(): Promise<Notification[]> {
  if (!readSupabasePublicEnv()) return [];
  const session = await accountSession();
  if (!session) return [];

  const { data, error } = await session.client
    .from("user_notifications")
    .select("id, actor_id, kind, created_at")
    .eq("recipient_id", session.userId)
    .in("kind", ["follow", "follow_request", "follow_accepted"])
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) throw new Error(error.message, { cause: error });
  const rows = (data ?? []) as UserNotificationRow[];
  if (rows.length === 0) return [];

  const actorIds = [...new Set(rows.map((r) => r.actor_id).filter(isUuid))];
  const handleByActor = new Map<string, string>();
  if (actorIds.length > 0) {
    const { data: profiles } = await session.client
      .from("public_profiles")
      .select(PROFILE_SUMMARY_COLUMNS)
      .in("id", actorIds);
    if (profiles) {
      const mapped = (profiles as ProfileSummaryRow[]).map(authorFromProfile);
      registerAuthors(mapped);
      for (const author of mapped) {
        if (author.handle && author.handle !== author.id) {
          handleByActor.set(author.id, author.handle);
        }
      }
    }
  }

  return rows.map((row) => {
    const at = Date.parse(row.created_at) || 0;
    const handle = handleByActor.get(row.actor_id);
    const meta = MESSAGE_FOR_KIND[row.kind] ?? MESSAGE_FOR_KIND.follow;
    return {
      id: `${meta.prefix}:${row.id}:${at}`,
      kind: "follow",
      actorId: row.actor_id,
      others: 0,
      agoMs: 0,
      at,
      text: meta.fallback,
      message: { key: meta.key },
      href: handle ? profileHref(handle) : null,
      ...(row.kind === "follow_request"
        ? { target: { kind: "follow_request" as const, requesterId: row.actor_id } }
        : {}),
    };
  });
}
