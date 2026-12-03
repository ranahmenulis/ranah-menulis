import { registerAuthors } from "@/features/community/post-model";
import {
  authorFromProfile,
  isUuid,
  PROFILE_SUMMARY_COLUMNS,
  type ProfileSummaryRow,
} from "@/features/community/storage/remote/row-mapping";
import type { PostBlock } from "@/features/community/types";
import { accountSession } from "@/features/studio/storage/store";
import { profileHref } from "@/features/profile/profile-href";
import { readSupabasePublicEnv } from "@/lib/env";
import type { Notification, NotificationKind } from "./types";

type UserNotificationKind =
  "follow" | "follow_request" | "follow_accepted" | "like" | "comment" | "reply";

type UserNotificationRow = {
  id: string;
  actor_id: string;
  kind: UserNotificationKind;
  post_id: string | null;
  comment_id: string | null;
  created_at: string;
};

type PostSnippetRow = {
  id: string;
  title: string | null;
  blocks: PostBlock[] | null;
};

const MAX_EXCERPT = 48;

function postLabel(row: PostSnippetRow | undefined): string {
  if (!row) return "";
  const title = (row.title ?? "").trim();
  if (title) return title;
  const text = (row.blocks ?? [])
    .map((b) => b.text?.trim() ?? "")
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  if (!text) return "";
  return text.length > MAX_EXCERPT ? `${text.slice(0, MAX_EXCERPT - 1).trimEnd()}…` : text;
}

const FOLLOW_META: Record<
  "follow" | "follow_request" | "follow_accepted",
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

function mapPostNotification(
  row: UserNotificationRow,
  at: number,
  title: string,
): Notification | null {
  if (!row.post_id) return null;
  const baseHref = `/postingan/${encodeURIComponent(row.post_id)}`;
  const hasTitle = title.length > 0;
  const params = hasTitle ? { title } : undefined;

  if (row.kind === "like") {
    return {
      id: `like:${row.id}:${at}`,
      kind: "reaction" satisfies NotificationKind,
      actorId: row.actor_id,
      others: 0,
      agoMs: 0,
      at,
      text: hasTitle ? `mengapresiasi tulisanmu “${title}”.` : "mengapresiasi tulisanmu.",
      message: { key: hasTitle ? "appreciatedPost" : "appreciatedPostPlain", params },
      href: baseHref,
    };
  }
  if (row.kind === "reply") {
    return {
      id: `reply:${row.id}:${at}`,
      kind: "comment" satisfies NotificationKind,
      actorId: row.actor_id,
      others: 0,
      agoMs: 0,
      at,
      text: hasTitle ? `membalas komentarmu di “${title}”.` : "membalas komentarmu.",
      message: { key: hasTitle ? "replyComment" : "replyCommentPlain", params },
      href: `${baseHref}#komentar`,
    };
  }
  return {
    id: `comment:${row.id}:${at}`,
    kind: "comment" satisfies NotificationKind,
    actorId: row.actor_id,
    others: 0,
    agoMs: 0,
    at,
    text: hasTitle ? `mengomentari tulisanmu “${title}”.` : "mengomentari tulisanmu.",
    message: { key: hasTitle ? "commentedPost" : "commentedPostPlain", params },
    href: `${baseHref}#komentar`,
  };
}

/**
 * Loads Community notifications (follow, follow_request, follow_accepted, like, comment, reply)
 * addressed to the signed-in user from `public.user_notifications`, registering actor profiles and
 * resolving post titles/excerpts for post links.
 */
export async function fetchFollowNotifications(): Promise<Notification[]> {
  if (!readSupabasePublicEnv()) return [];
  const session = await accountSession();
  if (!session) return [];

  const { data, error } = await session.client
    .from("user_notifications")
    .select("id, actor_id, kind, post_id, comment_id, created_at")
    .eq("recipient_id", session.userId)
    .in("kind", ["follow", "follow_request", "follow_accepted", "like", "comment", "reply"])
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) throw new Error(error.message, { cause: error });
  const rows = (data ?? []) as UserNotificationRow[];
  if (rows.length === 0) return [];

  const actorIds = [...new Set(rows.map((r) => r.actor_id).filter(isUuid))];
  const postIds = [
    ...new Set(rows.map((r) => r.post_id).filter((id): id is string => Boolean(id && isUuid(id)))),
  ];

  const [profilesRes, postsRes] = await Promise.all([
    actorIds.length > 0
      ? session.client.from("public_profiles").select(PROFILE_SUMMARY_COLUMNS).in("id", actorIds)
      : Promise.resolve({ data: null }),
    postIds.length > 0
      ? session.client.from("community_posts").select("id, title, blocks").in("id", postIds)
      : Promise.resolve({ data: null }),
  ]);

  const handleByActor = new Map<string, string>();
  if (profilesRes.data) {
    const mapped = (profilesRes.data as ProfileSummaryRow[]).map(authorFromProfile);
    registerAuthors(mapped);
    for (const author of mapped) {
      if (author.handle && author.handle !== author.id) {
        handleByActor.set(author.id, author.handle);
      }
    }
  }

  const labelByPost = new Map<string, string>();
  if (postsRes.data) {
    for (const row of postsRes.data as PostSnippetRow[]) {
      labelByPost.set(row.id, postLabel(row));
    }
  }

  return rows.flatMap((row) => {
    const at = Date.parse(row.created_at) || 0;
    if (row.kind === "like" || row.kind === "comment" || row.kind === "reply") {
      const mapped = mapPostNotification(
        row,
        at,
        row.post_id ? (labelByPost.get(row.post_id) ?? "") : "",
      );
      return mapped ? [mapped] : [];
    }
    const handle = handleByActor.get(row.actor_id);
    const meta = FOLLOW_META[row.kind] ?? FOLLOW_META.follow;
    return [
      {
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
      },
    ];
  });
}
