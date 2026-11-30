import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/ui/toast";
import { GroupManagement } from "@/features/kelola/admin/groups/group-management";
import { ME_ID } from "@/features/kelola/identity";
import { auditLog } from "@/features/kelola/audit/audit-log";
import { COASTAL_GROUP_ID } from "@/features/community/groups/group-model";
import { writingGroups } from "@/features/community/groups/group-store";
import { installDialogShim } from "@/test/dialog-shim";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => "/grup",
  useSearchParams: () => new URLSearchParams(window.location.search),
}));

const group = () => writingGroups.read().find((g) => g.id === COASTAL_GROUP_ID)!;

beforeEach(() => {
  installDialogShim();
  sessionStorage.clear();
  writingGroups.reset();
  auditLog.reset();
});
afterEach(() => {
  cleanup();
  writingGroups.reset();
  auditLog.reset();
});

function setup(onResult = vi.fn()) {
  render(
    <ToastProvider>
      <GroupManagement
        group={group()}
        reader="hafiz-rahman"
        platform={false}
        admin={false}
        onResult={onResult}
      />
    </ToastProvider>,
  );
  return onResult;
}

describe("GroupManagement", () => {
  it("has no invite-by-writer dropdown, only the code with copy and change", () => {
    setup();
    expect(screen.queryByRole("button", { name: "Undang anggota" })).toBeNull();
    expect(screen.queryByText("Pilih penulis")).toBeNull();
    expect(screen.getByText("PESISIR26")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Salin kode" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Ganti kode" })).toBeTruthy();
  });

  it("lets a Circle Admin make another member an admin", () => {
    // The signed-in reader (ME_ID) runs the circle; Hafiz is an ordinary member.
    writingGroups.write(
      writingGroups.read().map((g) =>
        g.id === COASTAL_GROUP_ID
          ? {
              ...g,
              members: g.members.map((m) => ({ ...m, admin: m.authorId === ME_ID })),
            }
          : g,
      ),
    );
    const onResult = setup();
    fireEvent.click(screen.getByRole("button", { name: /^Jadikan .* admin lingkar$/ }));
    expect(onResult).toHaveBeenCalledWith(
      expect.objectContaining({ ok: true, code: "adminGranted" }),
      true,
    );
    expect(group().members.find((m) => m.authorId === "hafiz-rahman")?.admin).toBe(true);
  });

  it("hides the Official toggle for Circle Admins and shows it only for RM platform admins", () => {
    setup();
    expect(screen.queryByRole("button", { name: "Tandai Official" })).toBeNull();
    cleanup();

    sessionStorage.setItem("rm-roles", "administrator");
    const onResult = vi.fn();
    render(
      <ToastProvider>
        <GroupManagement group={group()} reader={ME_ID} platform admin onResult={onResult} />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Tandai Official" }));
    expect(onResult).toHaveBeenCalledWith(
      expect.objectContaining({ ok: true, code: "officialGranted" }),
      true,
    );
    expect(group().official).toBe(true);
  });

  it("confirms before deleting a circle and invokes onDeleted", () => {
    writingGroups.write(
      writingGroups
        .read()
        .map((g) =>
          g.id === COASTAL_GROUP_ID
            ? { ...g, members: g.members.map((m) => ({ ...m, admin: m.authorId === ME_ID })) }
            : g,
        ),
    );
    const onResult = vi.fn();
    const onDeleted = vi.fn();
    render(
      <ToastProvider>
        <GroupManagement
          group={group()}
          reader={ME_ID}
          platform={false}
          admin={false}
          onResult={onResult}
          onDeleted={onDeleted}
        />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Hapus lingkar" }));
    const dialog = screen.getByRole("alertdialog", { name: "Hapus lingkar ini?" });
    expect(dialog).toBeTruthy();
    fireEvent.click(screen.getAllByRole("button", { name: "Hapus lingkar" }).at(-1)!);
    expect(onDeleted).toHaveBeenCalledWith(expect.objectContaining({ ok: true, code: "deleted" }));
    expect(writingGroups.read().some((g) => g.id === COASTAL_GROUP_ID)).toBe(false);
  });
});
