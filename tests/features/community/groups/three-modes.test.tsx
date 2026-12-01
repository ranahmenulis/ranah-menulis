import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GroupInviteLanding } from "@/features/community/groups/components/group-invite-landing";
import { GroupsView } from "@/features/community/groups/components/groups-view";
import { saveGroup } from "@/features/community/groups/group-actions";
import {
  previewGroupByCode,
  rotateInviteToken,
  setGroupCodeEnabled,
  setInviteLinkEnabled,
} from "@/features/community/groups/group-invite-actions";
import { writingGroups } from "@/features/community/groups/group-store";
import { roleGrants } from "@/features/kelola/admin/role-store";
import { ME_ID } from "@/features/kelola/identity";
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
  roleGrants.reset();
});

afterEach(() => {
  cleanup();
  writingGroups.reset();
  roleGrants.reset();
});

describe("Writing Circle 3-mode visibility (FB-0112-06)", () => {
  it("blocks non-RM-Admin from creating an Unlisted circle and allows RM Admin", () => {
    const denied = saveGroup({
      name: "Mitra Kampus",
      description: "B2B",
      visibility: "unlisted",
    });
    expect(denied.ok).toBe(false);
    expect(denied.code).toBe("unlistedAdminOnly");

    roleGrants.write([{ userId: ME_ID, role: "administrator", grantedBy: "system", at: 1 }]);
    const allowed = saveGroup(
      { name: "Mitra Kampus", description: "B2B", visibility: "unlisted" },
      { fromAdmin: true },
    );
    expect(allowed.ok).toBe(true);
    const created = writingGroups.read().find((g) => g.id === allowed.id);
    expect(created?.visibility).toBe("unlisted");
    expect(created?.codeEnabled).toBe(true);
    expect(created?.inviteToken).toBeTruthy();
    expect(created?.inviteLinkEnabled).toBe(true);
  });

  it("shows Public and Private-Discoverable in Explore while hiding Unlisted", () => {
    writingGroups.write([
      {
        id: "g-pub",
        name: "Lingkar Publik A",
        description: "Terbuka",
        visibility: "publik",
        code: "PUB001",
        members: [{ authorId: "hafiz-rahman", membershipId: "m1", admin: true }],
        invites: [],
        progress: [],
        hiddenPosts: [],
      },
      {
        id: "g-priv",
        name: "Lingkar Privat B",
        description: "Perlu persetujuan",
        visibility: "privat",
        code: "PRIV01",
        members: [{ authorId: "hafiz-rahman", membershipId: "m2", admin: true }],
        invites: [],
        progress: [],
        hiddenPosts: [],
      },
      {
        id: "g-unl",
        name: "Lingkar B2B Rahasia",
        description: "Eksklusif",
        visibility: "unlisted",
        code: "B2B001",
        members: [{ authorId: "hafiz-rahman", membershipId: "m3", admin: true }],
        invites: [],
        progress: [],
        hiddenPosts: [],
      },
    ]);

    render(<GroupsView />);
    expect(screen.getByText("Lingkar Publik A")).toBeTruthy();
    expect(screen.getByText("Lingkar Privat B")).toBeTruthy();
    expect(screen.queryByText("Lingkar B2B Rahasia")).toBeNull();
  });

  it("joins an Unlisted circle directly after previewing via Access Code and respects code disable", () => {
    writingGroups.write([
      {
        id: "g-unl",
        name: "Lingkar Penerbit X",
        description: "Khusus penulis mitra",
        visibility: "unlisted",
        code: "MITRA26",
        codeEnabled: true,
        inviteToken: "tokmitra12345678",
        inviteLinkEnabled: true,
        members: [{ authorId: "hafiz-rahman", membershipId: "m3", admin: true }],
        invites: [],
        progress: [],
        hiddenPosts: [],
      },
    ]);

    render(<GroupsView />);
    fireEvent.click(screen.getAllByRole("button", { name: "Gabung dengan kode" })[0]!);
    const dialog = screen.getByRole("dialog", { name: "Gabung dengan kode" });
    const input = within(dialog).getByRole("textbox", { name: "Access Code" });
    fireEvent.change(input, { target: { value: "MITRA26" } });
    fireEvent.submit(input.closest("form")!);

    expect(within(dialog).getByText("Lingkar Penerbit X")).toBeTruthy();
    expect(within(dialog).getByText("Khusus penulis mitra")).toBeTruthy();
    fireEvent.click(within(dialog).getByRole("button", { name: "Gabung" }));
    expect(push).toHaveBeenCalledWith("/grup/g-unl");
    expect(
      writingGroups
        .read()
        .find((g) => g.id === "g-unl")
        ?.members.some((m) => m.authorId === ME_ID),
    ).toBe(true);

    // RM Admin disables code -> preview rejects with codeDisabled
    roleGrants.write([{ userId: ME_ID, role: "administrator", grantedBy: "system", at: 1 }]);
    expect(setGroupCodeEnabled("g-unl", false).ok).toBe(true);
    const preview = previewGroupByCode("MITRA26");
    expect(preview.ok).toBe(false);
    if (!preview.ok) expect(preview.code).toBe("codeDisabled");
  });

  it("allows joining via Invitation Link and blocks revoked links", async () => {
    writingGroups.write([
      {
        id: "g-unl",
        name: "Komunitas Kampus Z",
        description: "Khusus mahasiswa",
        visibility: "unlisted",
        code: "KAMPUSZ",
        codeEnabled: true,
        inviteToken: "tokenkampusz1234",
        inviteLinkEnabled: true,
        members: [{ authorId: "hafiz-rahman", membershipId: "m3", admin: true }],
        invites: [],
        progress: [],
        hiddenPosts: [],
      },
    ]);

    render(<GroupInviteLanding token="tokenkampusz1234" />);
    expect(await screen.findByRole("heading", { name: "Komunitas Kampus Z" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Gabung" }));
    expect(push).toHaveBeenCalledWith("/grup/g-unl");

    // Revoke link as RM Admin
    cleanup();
    roleGrants.write([{ userId: ME_ID, role: "administrator", grantedBy: "system", at: 1 }]);
    expect(setInviteLinkEnabled("g-unl", false).ok).toBe(true);
    render(<GroupInviteLanding token="tokenkampusz1234" />);
    expect(await screen.findByText(/Tautan undangan ini sedang dinonaktifkan/)).toBeTruthy();

    // Rotate link re-enables with a new token
    expect(rotateInviteToken("g-unl").ok).toBe(true);
    const rotated = writingGroups.read().find((g) => g.id === "g-unl");
    expect(rotated?.inviteToken).not.toBe("tokenkampusz1234");
    expect(rotated?.inviteLinkEnabled).toBe(true);
  });
});
