import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AccountMenu } from "@/features/app-shell/account-menu";
import { emptyAccount } from "@/features/account/profile-mapping";
import { LiveAccountContext } from "@/features/account/live-account-context";
import { SessionProvider } from "@/lib/auth/session-context";
import { installDialogShim } from "@/test/dialog-shim";

installDialogShim();

const push = vi.hoisted(() => vi.fn());
const refresh = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, refresh }),
  usePathname: () => "/beranda",
}));

afterEach(() => {
  cleanup();
  push.mockClear();
  refresh.mockClear();
});

describe("AccountMenu", () => {
  it("offers own profile, Tersimpan, account settings, and reporting a problem from the avatar", () => {
    render(<AccountMenu />);
    fireEvent.click(screen.getByRole("button", { name: "Menu akun" }));
    const items = screen.getAllByRole("menuitem").map((n) => n.textContent);
    expect(items).toEqual([
      "Profil saya",
      "Tersimpan",
      "Pengaturan akun",
      "Panduan",
      "Laporkan masalah",
      "Keluar",
    ]);
  });

  it("adds Kelola for role holders only", () => {
    sessionStorage.setItem("rm-roles", "editor");
    render(<AccountMenu />);
    fireEvent.click(screen.getByRole("button", { name: "Menu akun" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Kelola" }));
    expect(push).toHaveBeenCalledWith("/kelola");
    sessionStorage.removeItem("rm-roles");
  });

  it("opens the chosen destination", () => {
    render(<AccountMenu />);
    fireEvent.click(screen.getByRole("button", { name: "Menu akun" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Tersimpan" }));
    expect(push).toHaveBeenCalledWith("/tersimpan");
  });

  it("opens the problem report form instead of leaving the page", () => {
    render(<AccountMenu />);
    fireEvent.click(screen.getByRole("button", { name: "Menu akun" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Laporkan masalah" }));
    expect(screen.getByRole("dialog", { name: "Laporkan masalah" })).toBeTruthy();
    expect(push).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    expect(screen.queryByRole("dialog", { name: "Laporkan masalah" })).toBeNull();
  });

  it("opens the guide list instead of leaving the page", () => {
    render(<AccountMenu />);
    fireEvent.click(screen.getByRole("button", { name: "Menu akun" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Panduan" }));
    expect(screen.getByRole("dialog", { name: "Panduan" })).toBeTruthy();
    expect(push).not.toHaveBeenCalled();
    const guide = screen.getByRole("dialog", { name: "Panduan" });
    fireEvent.click(within(guide).getByRole("button", { name: "Tutup" }));
    expect(screen.queryByRole("dialog", { name: "Panduan" })).toBeNull();
  });

  it("signs out, refreshes the session, and leaves for the sign-in screen", async () => {
    render(<AccountMenu />);
    fireEvent.click(screen.getByRole("button", { name: "Menu akun" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Keluar" }));
    await waitFor(() => expect(push).toHaveBeenCalledWith("/masuk"));
    expect(refresh).toHaveBeenCalled();
  });

  it("does not fall back to Rinjani Putri when a signed-in user has no display name yet", () => {
    render(
      <SessionProvider
        value={{ status: "user", userId: "u1", platformRoles: [], onboarded: false }}
      >
        <LiveAccountContext.Provider value={emptyAccount("wafiy@ranahmenulis.com")}>
          <AccountMenu />
        </LiveAccountContext.Provider>
      </SessionProvider>,
    );
    const button = screen.getByRole("button", { name: "Menu akun" });
    expect(button.textContent).not.toContain("RP");
    expect(button.textContent).toContain("W");
  });
});
