import { beforeEach, describe, expect, it, vi } from "vitest";
import { authorOf } from "@/features/community/post-model";
import { fetchFollowNotifications } from "@/features/notifications/remote-follow-notifications";

const mocks = vi.hoisted(() => ({
  accountSession: vi.fn(),
  readSupabasePublicEnv: vi.fn(),
}));

vi.mock("@/features/studio/storage/store", () => ({
  accountSession: mocks.accountSession,
}));

vi.mock("@/lib/env", () => ({
  readSupabasePublicEnv: mocks.readSupabasePublicEnv,
}));

const ACTOR_ID = "00000000-0000-4000-8000-000000000099";
const OWN_ID = "00000000-0000-4000-8000-000000000001";
const NOTIF_ID = "00000000-0000-4000-8000-000000000123";
const REQ_ID = "00000000-0000-4000-8000-000000000124";
const ACC_ID = "00000000-0000-4000-8000-000000000125";
const LIKE_ID = "00000000-0000-4000-8000-000000000126";
const COMM_ID = "00000000-0000-4000-8000-000000000127";
const REPL_ID = "00000000-0000-4000-8000-000000000128";
const POST_TITLED = "00000000-0000-4000-8000-000000000201";
const POST_UNTITLED = "00000000-0000-4000-8000-000000000202";
const POST_PHOTO_ONLY = "00000000-0000-4000-8000-000000000203";

beforeEach(() => {
  vi.clearAllMocks();
  mocks.readSupabasePublicEnv.mockReturnValue({ url: "https://example.supabase.co", anonKey: "k" });
});

describe("fetchFollowNotifications", () => {
  it("loads follow, like, comment, and reply notifications with post labels and links", async () => {
    const createdAt = "2026-12-03T05:00:00.000Z";
    const client = {
      from: (table: string) => {
        if (table === "user_notifications") {
          return {
            select: () => ({
              eq: () => ({
                in: () => ({
                  order: () => ({
                    limit: async () => ({
                      data: [
                        {
                          id: NOTIF_ID,
                          actor_id: ACTOR_ID,
                          kind: "follow",
                          post_id: null,
                          comment_id: null,
                          created_at: createdAt,
                        },
                        {
                          id: REQ_ID,
                          actor_id: ACTOR_ID,
                          kind: "follow_request",
                          post_id: null,
                          comment_id: null,
                          created_at: createdAt,
                        },
                        {
                          id: ACC_ID,
                          actor_id: ACTOR_ID,
                          kind: "follow_accepted",
                          post_id: null,
                          comment_id: null,
                          created_at: createdAt,
                        },
                        {
                          id: LIKE_ID,
                          actor_id: ACTOR_ID,
                          kind: "like",
                          post_id: POST_TITLED,
                          comment_id: null,
                          created_at: createdAt,
                        },
                        {
                          id: COMM_ID,
                          actor_id: ACTOR_ID,
                          kind: "comment",
                          post_id: POST_UNTITLED,
                          comment_id: "c1",
                          created_at: createdAt,
                        },
                        {
                          id: REPL_ID,
                          actor_id: ACTOR_ID,
                          kind: "reply",
                          post_id: POST_PHOTO_ONLY,
                          comment_id: "c2",
                          created_at: createdAt,
                        },
                      ],
                      error: null,
                    }),
                  }),
                }),
              }),
            }),
          };
        }
        if (table === "public_profiles") {
          return {
            select: () => ({
              in: async () => ({
                data: [
                  {
                    id: ACTOR_ID,
                    display_name: "Larasati",
                    username: "larasati_",
                    country: "ID",
                    is_private: false,
                    avatar_path: null,
                  },
                ],
                error: null,
              }),
            }),
          };
        }
        if (table === "community_posts") {
          return {
            select: () => ({
              in: async () => ({
                data: [
                  { id: POST_TITLED, title: "Senja di Dermaga", blocks: [] },
                  {
                    id: POST_UNTITLED,
                    title: "",
                    blocks: [{ type: "paragraph", text: "Catatan singkat tanpa judul hari ini" }],
                  },
                  { id: POST_PHOTO_ONLY, title: "", blocks: [] },
                ],
                error: null,
              }),
            }),
          };
        }
        return {};
      },
    };
    mocks.accountSession.mockResolvedValue({ userId: OWN_ID, client });

    const items = await fetchFollowNotifications();
    const at = Date.parse(createdAt);
    expect(items).toEqual([
      {
        id: `follow:${NOTIF_ID}:${at}`,
        kind: "follow",
        actorId: ACTOR_ID,
        others: 0,
        agoMs: 0,
        at,
        text: "mulai mengikutimu.",
        message: { key: "followed" },
        href: "/penulis/larasati_",
      },
      {
        id: `follow-request:${REQ_ID}:${at}`,
        kind: "follow",
        actorId: ACTOR_ID,
        others: 0,
        agoMs: 0,
        at,
        text: "meminta untuk mengikutimu.",
        message: { key: "followRequest" },
        href: "/penulis/larasati_",
        target: { kind: "follow_request", requesterId: ACTOR_ID },
      },
      {
        id: `follow-accepted:${ACC_ID}:${at}`,
        kind: "follow",
        actorId: ACTOR_ID,
        others: 0,
        agoMs: 0,
        at,
        text: "menerima permintaan mengikutimu.",
        message: { key: "followAccepted" },
        href: "/penulis/larasati_",
      },
      {
        id: `like:${LIKE_ID}:${at}`,
        kind: "reaction",
        actorId: ACTOR_ID,
        others: 0,
        agoMs: 0,
        at,
        text: "mengapresiasi tulisanmu “Senja di Dermaga”.",
        message: { key: "appreciatedPost", params: { title: "Senja di Dermaga" } },
        href: `/postingan/${POST_TITLED}`,
      },
      {
        id: `comment:${COMM_ID}:${at}`,
        kind: "comment",
        actorId: ACTOR_ID,
        others: 0,
        agoMs: 0,
        at,
        text: "mengomentari tulisanmu “Catatan singkat tanpa judul hari ini”.",
        message: {
          key: "commentedPost",
          params: { title: "Catatan singkat tanpa judul hari ini" },
        },
        href: `/postingan/${POST_UNTITLED}#komentar`,
      },
      {
        id: `reply:${REPL_ID}:${at}`,
        kind: "comment",
        actorId: ACTOR_ID,
        others: 0,
        agoMs: 0,
        at,
        text: "membalas komentarmu.",
        message: { key: "replyCommentPlain", params: undefined },
        href: `/postingan/${POST_PHOTO_ONLY}#komentar`,
      },
    ]);
    expect(authorOf(ACTOR_ID)).toMatchObject({
      id: ACTOR_ID,
      name: "Larasati",
      handle: "larasati_",
    });
  });

  it("returns empty list when signed out", async () => {
    mocks.accountSession.mockResolvedValue(null);
    expect(await fetchFollowNotifications()).toEqual([]);
  });
});
