import { cleanup, configure, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/ui/toast";
import { resetAccount, saveAccount } from "@/features/account/account-store";
import { registerAuthors } from "@/features/community/post-model";
import { createMemoryPostStore } from "@/features/community/storage/memory-store";
import type { PostStore } from "@/features/community/storage/post-store";
import { ProfileView } from "@/features/profile/components/profile-view";
import { installDialogShim } from "@/test/dialog-shim";

const holder = vi.hoisted(() => ({ store: null as unknown as PostStore }));
vi.mock("@/features/community/storage/store", () => ({
  get postStore() {
    return holder.store;
  },
}));

installDialogShim();
configure({ asyncUtilTimeout: 5000 });

const WRITER_ID = "00000000-0000-4000-8000-000000000a01";

beforeEach(() => {
  sessionStorage.clear();
  holder.store = createMemoryPostStore();
});
afterEach(() => {
  cleanup();
  resetAccount();
});

const renderProfile = (handle: string) =>
  render(
    <ToastProvider>
      <ProfileView handle={handle} />
    </ToastProvider>,
  );

describe("ProfileView, private profile (FB-0112-14)", () => {
  it("shows another reader only the username and a lock", async () => {
    registerAuthors([
      { id: WRITER_ID, name: "Sekar Ayu", handle: "sekarayu", country: "ID", private: true },
    ]);
    renderProfile("sekarayu");

    expect((await screen.findByRole("heading", { level: 1 })).textContent).toBe("@sekarayu");
    expect(screen.getByText("Profil ini privat")).toBeTruthy();
    expect(screen.queryByText("Sekar Ayu")).toBeNull();
    expect(screen.queryByRole("button", { name: /Ikuti|Mengikuti/ })).toBeNull();
    expect(screen.queryByRole("tablist")).toBeNull();
    expect(screen.queryByText("pengikut")).toBeNull();
  });

  it("keeps the whole page for the owner, with a small private mark", async () => {
    saveAccount({
      registered: true,
      profile: { name: "Laras Wening", username: "laras", isPrivate: true },
    });
    renderProfile("laras");

    expect(
      (await screen.findByRole("heading", { level: 1, name: "Laras Wening" })).textContent,
    ).toBe("Laras Wening");
    expect(screen.getByText("Profil privat")).toBeTruthy();
    expect(screen.getByRole("tablist")).toBeTruthy();
    expect(screen.queryByText("Profil ini privat")).toBeNull();
  });

  it("shows a public profile in full", async () => {
    registerAuthors([{ id: WRITER_ID, name: "Sekar Ayu", handle: "sekarayu", country: "ID" }]);
    renderProfile("sekarayu");
    expect((await screen.findByRole("heading", { level: 1 })).textContent).toBe("Sekar Ayu");
    expect(screen.queryByText("Profil ini privat")).toBeNull();
  });
});
