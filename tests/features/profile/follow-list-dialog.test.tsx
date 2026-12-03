import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/ui/toast";
import { FollowListDialog } from "@/features/profile/components/follow-list-dialog";
import { installDialogShim } from "@/test/dialog-shim";

const mocks = vi.hoisted(() => ({
  fetchFollowList: vi.fn(),
  accountSession: vi.fn(),
  readSupabasePublicEnv: vi.fn(),
  answerFollowRequest: vi.fn(),
  incomingAuthors: [] as { id: string; name: string; handle: string; country: "ID" }[],
}));

vi.mock("@/features/community/storage/remote/follow-counts", () => ({
  fetchFollowList: mocks.fetchFollowList,
}));

vi.mock("@/features/community/hooks/use-follow-requests", () => ({
  useFollowRequests: () => ({
    requestedIds: [],
    incomingAuthors: mocks.incomingAuthors,
    loaded: true,
  }),
  answerFollowRequest: mocks.answerFollowRequest,
}));

vi.mock("@/features/studio/storage/store", () => ({
  accountSession: mocks.accountSession,
}));

vi.mock("@/lib/env", () => ({
  readSupabasePublicEnv: mocks.readSupabasePublicEnv,
}));

installDialogShim();

const OWN_ID = "00000000-0000-4000-8000-000000000001";
const USER_B = {
  id: "00000000-0000-4000-8000-000000000002",
  name: "Salsabila",
  handle: "salsabila_hfani",
  country: "ID" as const,
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.incomingAuthors = [];
  mocks.answerFollowRequest.mockResolvedValue(true);
  mocks.readSupabasePublicEnv.mockReturnValue({ url: "https://example.supabase.co", anonKey: "k" });
  mocks.accountSession.mockResolvedValue({ userId: OWN_ID });
});
afterEach(cleanup);

describe("FollowListDialog", () => {
  it("shows Follow back for non-followed followers and unfollow/follow in the modal", async () => {
    mocks.fetchFollowList.mockResolvedValue([USER_B]);
    const onToggleFollow = vi.fn();

    render(
      <ToastProvider>
        <FollowListDialog
          open
          kind="followers"
          onKindChange={() => {}}
          onClose={() => {}}
          profileName="Larasati"
          authorId="me"
          own
          sampleWorld={false}
          marks={{}}
          isFollowingAuthor={() => false}
          onToggleFollow={onToggleFollow}
        />
      </ToastProvider>,
    );

    expect(await screen.findByText("Salsabila")).toBeTruthy();
    const followBack = screen.getByRole("button", { name: "Ikuti balik" });
    fireEvent.click(followBack);
    expect(onToggleFollow).toHaveBeenCalledWith(USER_B.id, "Salsabila");
  });

  it("shows Following (unfollow) when already followed", async () => {
    mocks.fetchFollowList.mockResolvedValue([USER_B]);
    const onToggleFollow = vi.fn();

    render(
      <ToastProvider>
        <FollowListDialog
          open
          kind="following"
          onKindChange={() => {}}
          onClose={() => {}}
          profileName="Larasati"
          authorId="me"
          own
          sampleWorld={false}
          marks={{}}
          isFollowingAuthor={(id) => id === USER_B.id}
          onToggleFollow={onToggleFollow}
        />
      </ToastProvider>,
    );

    await waitFor(() => expect(screen.getByText("@salsabila_hfani")).toBeTruthy());
    const btn = screen.getByRole("button", { name: "Mengikuti" });
    expect(btn.getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(btn);
    expect(onToggleFollow).toHaveBeenCalledWith(USER_B.id, "Salsabila");
  });

  it("renders pending follow requests on own Followers tab with Accept and Decline actions", async () => {
    mocks.fetchFollowList.mockResolvedValue([]);
    mocks.incomingAuthors = [USER_B];

    render(
      <ToastProvider>
        <FollowListDialog
          open
          kind="followers"
          onKindChange={() => {}}
          onClose={() => {}}
          profileName="Larasati"
          authorId="me"
          own
          sampleWorld={false}
          marks={{}}
          isFollowingAuthor={() => false}
          onToggleFollow={() => {}}
        />
      </ToastProvider>,
    );

    expect(await screen.findByText("Permintaan mengikuti")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Terima" }));
    expect(mocks.answerFollowRequest).toHaveBeenCalledWith(USER_B.id, true);
    fireEvent.click(screen.getByRole("button", { name: "Tolak" }));
    expect(mocks.answerFollowRequest).toHaveBeenCalledWith(USER_B.id, false);
  });
});
