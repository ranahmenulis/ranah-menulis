import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LiveAccountContext } from "@/features/account/live-account-context";
import { emptyAccount } from "@/features/account/profile-mapping";
import { readAccount, resetAccount, saveAccount } from "@/features/account/account-store";
import { TourPickerDialog } from "@/features/tour/components/tour-picker-dialog";
import { TourProvider } from "@/features/tour/components/tour-provider";
import { useTourTrigger } from "@/features/tour/tour-context";
import type { Tours } from "@/features/tour/tour-state";
import { SessionProvider, type SessionInfo } from "@/lib/auth/session-context";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { installDialogShim } from "@/test/dialog-shim";

installDialogShim();

const path = vi.hoisted(() => ({ value: "/studio" }));
const pushMock = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({
  usePathname: () => path.value,
  useRouter: () => ({ push: pushMock }),
}));

const notes = dictionaries.id.tour.items.notes;
const board = dictionaries.id.tour.items.leaderboard;
const user: SessionInfo = { status: "user", userId: "u1", platformRoles: [] };
const guest: SessionInfo = { status: "guest", userId: null, platformRoles: [] };

function Board() {
  useTourTrigger("leaderboard");
  return <p>papan</p>;
}

function accountWith(tours: Tours) {
  const account = emptyAccount("w@ranahmenulis.com");
  account.prefs.tours = tours;
  return account;
}

function app(tours: Tours = {}, session: SessionInfo = user, children: ReactNode = <p>isi</p>) {
  return (
    <SessionProvider value={session}>
      <LiveAccountContext.Provider value={accountWith(tours)}>
        <TourProvider>{children}</TourProvider>
      </LiveAccountContext.Provider>
    </SessionProvider>
  );
}

const settle = () => act(() => void vi.advanceTimersByTime(800));
const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

beforeEach(() => {
  vi.useFakeTimers();
  path.value = "/studio";
  localStorage.clear();
});
afterEach(() => {
  cleanup();
  resetAccount();
  vi.useRealTimers();
});

describe("TourProvider", () => {
  it("opens the tour of the page by itself, after a short wait", () => {
    render(app());
    expect(screen.queryByRole("dialog")).toBeNull();
    settle();
    expect(screen.getByRole("dialog", { name: notes.steps[0].title })).toBeTruthy();
  });

  it("opens the single-slide ecosystem onboarding reminder once on /beranda", () => {
    path.value = "/beranda";
    const { rerender } = render(app());
    settle();
    const eco = dictionaries.id.tour.items.ecosystem;
    expect(screen.getByRole("dialog", { name: eco.steps[0].title })).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "Baca Community Guidelines" }).getAttribute("href"),
    ).toBe("/pedoman-komunitas");
    expect(screen.queryByRole("button", { name: "Kembali" })).toBeNull();
    click("Selesai");
    expect(readAccount().prefs.tours.ecosystem).toBe("completed");
    rerender(app({ ecosystem: "completed" }));
    settle();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("remembers a finished tour on the account and does not open it again", () => {
    const { rerender } = render(app());
    settle();
    for (let i = 0; i < notes.steps.length - 1; i++) click("Lanjut");
    click("Selesai");
    expect(readAccount().prefs.tours.notes).toBe("completed");
    expect(screen.queryByRole("dialog")).toBeNull();
    rerender(app());
    settle();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("remembers Skip too", () => {
    render(app());
    settle();
    click("Lewati");
    expect(readAccount().prefs.tours.notes).toBe("skipped");
  });

  it("stays quiet when the tour was already done", () => {
    render(app({ notes: "completed" }));
    settle();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("stays quiet on pages with no tour", () => {
    path.value = "/tersimpan";
    render(app());
    settle();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("gives guests no tour by itself", () => {
    render(app({}, guest));
    settle();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("waits while another dialog is open", () => {
    const other = document.createElement("dialog");
    other.setAttribute("open", "");
    document.body.append(other);
    render(app());
    settle();
    expect(screen.queryByRole("dialog", { name: notes.steps[0].title })).toBeNull();
    other.remove();
    settle();
    expect(screen.getByRole("dialog", { name: notes.steps[0].title })).toBeTruthy();
  });

  it("opens the leaderboard tour only for a block that is on the page", () => {
    path.value = "/grup/g1";
    const { rerender } = render(app({}, user, <p>tanpa papan</p>));
    settle();
    expect(screen.queryByRole("dialog")).toBeNull();
    rerender(app({}, user, <Board />));
    settle();
    expect(screen.getByRole("dialog", { name: board.steps[0].title })).toBeTruthy();
  });
});

describe("TourPickerDialog", () => {
  function picker(tours: Tours = {}) {
    return (
      <LiveAccountContext.Provider value={accountWith(tours)}>
        <TourPickerDialog onClose={vi.fn()} />
      </LiveAccountContext.Provider>
    );
  }

  it("lists every tour with its status and puts the one of this page first", () => {
    path.value = "/studio/streak";
    render(picker({ notes: "completed", post: "skipped" }));
    const rows = screen.getAllByRole("listitem");
    expect(rows).toHaveLength(8);
    expect(rows[0].textContent).toContain("Studio: Streak");
    expect(rows[0].textContent).toContain("Halaman ini");
    expect(screen.getByText(/Studio: membuat naskah/).closest("li")?.textContent).toContain(
      "Selesai",
    );
    expect(screen.getByText(/Community: membuat postingan/).closest("li")?.textContent).toContain(
      "Dilewati",
    );
  });

  it("replays a finished tour without taking back that it was done", () => {
    // The device store stands in for the account here: `recordTour` reads the account fresh.
    saveAccount({ prefs: { tours: { notes: "completed" } } });
    render(picker({ notes: "completed" }));
    click(`Ulangi: ${notes.name}`);
    expect(screen.getByRole("dialog", { name: notes.steps[0].title })).toBeTruthy();
    click("Lewati");
    expect(readAccount().prefs.tours.notes).toBe("completed");
  });

  it("starts a tour the reader never saw and records it", () => {
    render(picker());
    click(`Mulai: ${notes.name}`);
    click("Lewati");
    expect(readAccount().prefs.tours.notes).toBe("skipped");
  });

  it("navigates to another tour's page when started from TourPickerDialog inside TourProvider", () => {
    pushMock.mockClear();
    path.value = "/postingan/abc";
    const onClose = vi.fn();
    const { rerender } = render(
      app({ post: "completed" }, user, <TourPickerDialog onClose={onClose} />),
    );
    click(`Ulangi: ${dictionaries.id.tour.items.post.name}`);
    expect(onClose).toHaveBeenCalled();
    expect(pushMock).toHaveBeenCalledWith("/jelajahi");

    path.value = "/jelajahi";
    rerender(app({ post: "completed" }, user, <p>jelajahi</p>));
    act(() => vi.advanceTimersByTime(800));
    expect(
      screen.getByRole("dialog", { name: dictionaries.id.tour.items.post.steps[0].title }),
    ).toBeTruthy();
  });
});
