import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ME_ID } from "@/features/kelola/identity";
import { resetAccount, saveAccount } from "@/features/account/account-store";
import { auditLog } from "@/features/kelola/audit/audit-log";
import { suspensions } from "@/features/kelola/admin/role-store";
import { GroupSettingsDialog } from "@/features/community/groups/components/group-dialogs";
import { GroupInvitations } from "@/features/community/groups/components/group-invitations";
import { GroupView } from "@/features/community/groups/components/group-view";
import { GroupsView } from "@/features/community/groups/components/groups-view";
import { removeGroupMember } from "@/features/community/groups/group-actions";
import { COASTAL_GROUP_ID } from "@/features/community/groups/group-model";
import { writingGroups } from "@/features/community/groups/group-store";
import { installDialogShim } from "@/test/dialog-shim";

const { push } = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
  usePathname: () => "/grup",
  useSearchParams: () => new URLSearchParams(window.location.search),
}));

beforeEach(() => {
  installDialogShim();
  push.mockClear();
  sessionStorage.clear();
  writingGroups.reset();
  auditLog.reset();
  suspensions.reset();
});

afterEach(() => {
  cleanup();
  resetAccount();
  writingGroups.reset();
  auditLog.reset();
  suspensions.reset();
});

describe("group screens", () => {
  it("shows a skeleton, not 'not available', while the server copy of the circles loads", () => {
    const settled = vi.spyOn(writingGroups, "useSettled").mockReturnValue(false);
    render(<GroupView id="lingkar-yang-belum-dimuat" />);
    expect(screen.queryByText("Lingkar ini tidak tersedia.")).toBeNull();
    settled.mockReturnValue(true);
    cleanup();
    render(<GroupView id="lingkar-yang-belum-dimuat" />);
    expect(screen.getByText("Lingkar ini tidak tersedia.")).toBeTruthy();
    settled.mockRestore();
  });

  it("submits to the visible group form when the previous route still has a hidden dialog", () => {
    const hiddenSaved = vi.fn();
    const visibleSaved = vi.fn();
    render(
      <>
        <div hidden>
          <GroupSettingsDialog onSaved={hiddenSaved} onClose={vi.fn()} />
        </div>
        <GroupSettingsDialog onSaved={visibleSaved} onClose={vi.fn()} />
      </>,
    );

    const dialog = within(screen.getByRole("dialog", { name: "Buat Lingkar Menulis" }));
    fireEvent.change(dialog.getByLabelText("Nama lingkar"), {
      target: { value: "Ruang yang terlihat" },
    });
    fireEvent.click(dialog.getByRole("button", { name: "Buat lingkar" }));

    expect(visibleSaved).toHaveBeenCalledOnce();
    expect(hiddenSaved).not.toHaveBeenCalled();
    expect(writingGroups.read().at(-1)?.name).toBe("Ruang yang terlihat");
  });

  it("does not suggest signing in again to a suspended writer", () => {
    suspensions.write([{ userId: ME_ID, by: "nur-aisyah", at: 1, reason: "Alasan" }]);
    render(<GroupsView />);

    expect(screen.getByText(/Akun aktif diperlukan/)).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Masuk" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Buat lingkar" })).toBeNull();
  });

  it("validates the code, previews the circle, and closes the dialog before opening the group", async () => {
    render(<GroupsView />);
    fireEvent.click(screen.getByRole("button", { name: "Gabung dengan kode" }));
    const dialog = screen.getByRole("dialog", { name: "Gabung dengan kode" });
    const code = within(dialog).getByRole("textbox", { name: "Access Code" });
    fireEvent.change(code, { target: { value: "kode salah" } });
    fireEvent.submit(code.closest("form")!);
    expect(within(dialog).getByText(/Kode undangan tidak berlaku/)).toBeTruthy();
    expect((code as HTMLInputElement).value).toBe("kode salah");
    fireEvent.change(code, { target: { value: "pesisir26" } });
    fireEvent.submit(code.closest("form")!);
    expect(within(dialog).getByText("Grup Penulis Pesisir")).toBeTruthy();
    fireEvent.click(within(dialog).getByRole("button", { name: "Buka lingkar" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(push).toHaveBeenCalledWith("/grup/penulis-pesisir");
  });

  it("accepts the local invitation and keeps the announcement after the row disappears", () => {
    function InvitationFixture() {
      return <GroupInvitations groups={writingGroups.use()} reader={ME_ID} />;
    }
    render(<InvitationFixture />);
    expect(screen.getByText(/mengundangmu ke Ruang Cerpen/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Terima" }));
    expect(screen.queryByRole("button", { name: "Terima" })).toBeNull();
    expect(screen.getByRole("status").textContent).toBe("Kamu bergabung dengan lingkar.");
    expect(screen.getByRole("link", { name: "Ruang Cerpen" }).getAttribute("href")).toBe(
      "/grup/ruang-cerpen",
    );
  });

  it("hides the public member list and hides leaderboard details after leaving", async () => {
    render(<GroupView id={COASTAL_GROUP_ID} />);
    expect(await screen.findByRole("link", { name: "@hafizrahman" })).toBeTruthy();
    expect(screen.queryByRole("list", { name: "Anggota lingkar" })).toBeNull();
    act(() => {
      removeGroupMember(COASTAL_GROUP_ID, ME_ID);
    });
    expect(screen.getByRole("heading", { name: "Grup Penulis Pesisir" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Minta bergabung" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: "@hafizrahman" })).toBeNull();
  });

  it("blocks non-members from viewing an Unlisted circle directly by URL", async () => {
    const unlistedId = "b2b-unlisted";
    writingGroups.write([
      ...writingGroups.read(),
      {
        id: unlistedId,
        name: "Lingkar Kampus Eksklusif",
        description: "Khusus mitra universitas",
        visibility: "unlisted",
        code: "KAMPUS26",
        codeEnabled: true,
        inviteToken: "tokenkampus123456",
        inviteLinkEnabled: true,
        members: [{ authorId: "hafiz-rahman", membershipId: "m-1", admin: true }],
        invites: [],
        requests: [],
        progress: [],
        hiddenPosts: [],
      },
    ]);
    render(<GroupView id={unlistedId} />);
    expect(await screen.findByText("Lingkar ini tidak tersedia.")).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Lingkar Kampus Eksklusif" })).toBeNull();
    expect(screen.queryByText(/Hafiz Rahman/)).toBeNull();
  });

  it("shows the active signed-in creator name and handle instead of Rinjani Putri", async () => {
    saveAccount({
      registered: true,
      profile: { name: "Ibnul Wafiy", username: "ibnulwafiy", bio: "", genres: [], avatar: null },
    });
    const created = writingGroups.read();
    const customId = "circle-wafiy";
    writingGroups.write([
      ...created,
      {
        id: customId,
        name: "PPI UEA Menulis",
        description: "",
        visibility: "publik",
        code: "UEA2026",
        members: [{ authorId: ME_ID, membershipId: "m-wafiy", admin: true }],
        invites: [],
        requests: [],
        progress: [],
        hiddenPosts: [],
      },
    ]);

    render(<GroupView id={customId} />);
    expect(await screen.findByRole("link", { name: "@ibnulwafiy" })).toBeTruthy();
    expect(screen.queryByRole("list", { name: "Anggota lingkar" })).toBeNull();
    expect(screen.queryByText(/Rinjani Putri/)).toBeNull();
  });
});
