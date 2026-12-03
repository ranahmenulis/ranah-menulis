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

beforeEach(() => {
  vi.clearAllMocks();
  mocks.readSupabasePublicEnv.mockReturnValue({ url: "https://example.supabase.co", anonKey: "k" });
});

describe("fetchFollowNotifications", () => {
  it("loads follow, follow_request, and follow_accepted notifications and registers actor profiles", async () => {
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
                        { id: NOTIF_ID, actor_id: ACTOR_ID, kind: "follow", created_at: createdAt },
                        {
                          id: REQ_ID,
                          actor_id: ACTOR_ID,
                          kind: "follow_request",
                          created_at: createdAt,
                        },
                        {
                          id: ACC_ID,
                          actor_id: ACTOR_ID,
                          kind: "follow_accepted",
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
