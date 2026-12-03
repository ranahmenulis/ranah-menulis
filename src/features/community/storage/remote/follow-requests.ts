import { registerAuthors } from "@/features/community/post-model";
import type { Author } from "@/features/community/types";
import { accountSession } from "@/features/studio/storage/store";
import { readSupabasePublicEnv } from "@/lib/env";
import {
  authorFromProfile,
  isUuid,
  PROFILE_SUMMARY_COLUMNS,
  type ProfileSummaryRow,
} from "./row-mapping";

export type FollowRequestSnapshot = {
  requestedIds: string[];
  incomingAuthors: Author[];
};

const EMPTY: FollowRequestSnapshot = { requestedIds: [], incomingAuthors: [] };

/**
 * Loads outgoing pending follow requests (`requester_id = me`) and incoming follow requests
 * (`target_id = me`, enriched with `public_profiles`) for the signed-in user.
 */
export async function fetchFollowRequestState(): Promise<FollowRequestSnapshot> {
  if (!readSupabasePublicEnv()) return EMPTY;
  const session = await accountSession();
  if (!session) return EMPTY;

  const [outgoingRes, incomingRes] = await Promise.all([
    session.client.from("follow_requests").select("target_id").eq("requester_id", session.userId),
    session.client
      .from("follow_requests")
      .select("requester_id")
      .eq("target_id", session.userId)
      .order("created_at", { ascending: false })
      .limit(200),
  ]);

  if (outgoingRes.error) throw new Error(outgoingRes.error.message, { cause: outgoingRes.error });
  if (incomingRes.error) throw new Error(incomingRes.error.message, { cause: incomingRes.error });

  const requestedIds = ((outgoingRes.data ?? []) as { target_id: string }[])
    .map((r) => r.target_id)
    .filter(isUuid);

  const requesterIds = ((incomingRes.data ?? []) as { requester_id: string }[])
    .map((r) => r.requester_id)
    .filter(isUuid);

  if (requesterIds.length === 0) return { requestedIds, incomingAuthors: [] };

  const { data: profiles } = await session.client
    .from("public_profiles")
    .select(PROFILE_SUMMARY_COLUMNS)
    .in("id", requesterIds);

  const byId = new Map<string, Author>();
  if (profiles) {
    const authors = (profiles as ProfileSummaryRow[]).map(authorFromProfile);
    registerAuthors(authors);
    for (const author of authors) byId.set(author.id, author);
  }

  const incomingAuthors = requesterIds.flatMap((id) => {
    const author = byId.get(id);
    return author ? [author] : [];
  });

  return { requestedIds, incomingAuthors };
}

/** Sends a follow request to a private account (idempotent). */
export async function sendFollowRequest(targetId: string): Promise<void> {
  if (!isUuid(targetId)) throw new Error("Invalid target user");
  const session = await accountSession();
  if (!session) throw new Error("Not signed in");
  const { error } = await session.client
    .from("follow_requests")
    .upsert(
      { requester_id: session.userId, target_id: targetId },
      { onConflict: "requester_id,target_id", ignoreDuplicates: true },
    );
  if (error) throw new Error(error.message, { cause: error });
}

/** Cancels a pending outgoing follow request. */
export async function cancelFollowRequest(targetId: string): Promise<void> {
  if (!isUuid(targetId)) throw new Error("Invalid target user");
  const session = await accountSession();
  if (!session) throw new Error("Not signed in");
  const { error } = await session.client
    .from("follow_requests")
    .delete()
    .eq("requester_id", session.userId)
    .eq("target_id", targetId);
  if (error) throw new Error(error.message, { cause: error });
}

/** Accepts or declines an incoming follow request for the signed-in private account owner. */
export async function respondFollowRequest(requesterId: string, accept: boolean): Promise<boolean> {
  if (!isUuid(requesterId)) return false;
  const session = await accountSession();
  if (!session) throw new Error("Not signed in");
  const { data, error } = await session.client.rpc("respond_follow_request", {
    p_requester_id: requesterId,
    p_accept: accept,
  });
  if (error) throw new Error(error.message, { cause: error });
  return Boolean(data);
}
