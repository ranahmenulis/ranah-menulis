import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ME_ID } from "@/features/kelola/identity";
import { registerAuthors } from "@/features/community/post-model";
import { CircleBoard } from "@/features/community/groups/components/circle-board";
import { removeGroupMember } from "@/features/community/groups/group-actions";
import type { WritingGroup } from "@/features/community/groups/group-model";
import { writingGroups } from "@/features/community/groups/group-store";

const member = (authorId: string, extra: object = {}) => ({
  authorId,
  membershipId: `m:${authorId}`,
  admin: false,
  ...extra,
});
const words = (authorId: string, day: string, count: number) => ({
  authorId,
  membershipId: `m:${authorId}`,
  day,
  words: count,
});
const circle = (extra: Partial<WritingGroup> = {}): WritingGroup => ({
  id: "c",
  name: "Lingkar",
  description: "",
  visibility: "publik",
  code: "X",
  members: [member(ME_ID), member("hafiz-rahman")],
  invites: [],
  progress: [],
  hiddenPosts: [],
  ...extra,
});

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  writingGroups.reset();
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-11-25T05:00:00Z"));
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  writingGroups.reset();
});

describe("the circle leaderboard", () => {
  it("lists every member right away with 0 words, avatar, and clickable @username (FB-0212-02, FB-0312-17)", async () => {
    registerAuthors([
      {
        id: "penulis-foto",
        name: "Penulis Foto",
        handle: "penulisfoto",
        country: "ID",
        avatarUrl: "https://example.com/avatar.png",
      },
    ]);
    render(
      <CircleBoard
        group={circle({ members: [member(ME_ID), member("penulis-foto")] })}
        reader={ME_ID}
      />,
    );
    const list = await screen.findByRole("list", { name: "Peringkat leaderboard" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(2);
    expect(within(list).getAllByText("0 kata")).toHaveLength(2);
    const link = within(list).getByRole("link", { name: "@penulisfoto" });
    expect(link.getAttribute("href")).toBe("/penulis/penulisfoto");
    const img = within(list).getByRole("img", { name: "Penulis Foto" }) as HTMLImageElement;
    expect(img.getAttribute("src")).toBe("https://example.com/avatar.png");
  });

  it("says so when the circle has no members", async () => {
    render(<CircleBoard group={circle({ members: [] })} reader={ME_ID} />);
    expect(await screen.findByText("Belum ada anggota.")).toBeTruthy();
    expect(screen.queryByRole("list", { name: "Peringkat leaderboard" })).toBeNull();
  });

  it("ranks members, shares a rank on a tie, and labels no member as an example", async () => {
    const group = circle({
      members: [
        member(ME_ID, { board: true, boardSince: "2026-11-01" }),
        member("hafiz-rahman", { board: true, boardSince: "2026-11-01" }),
        member("nur-aisyah", { board: true, boardSince: "2026-11-01" }),
      ],
      words: [
        words(ME_ID, "2026-11-10", 500),
        words("hafiz-rahman", "2026-11-10", 500),
        words("nur-aisyah", "2026-11-10", 100),
      ],
    });
    render(<CircleBoard group={group} reader={ME_ID} />);
    const list = await screen.findByRole("list", { name: "Peringkat leaderboard" });
    const ranks = within(list)
      .getAllByLabelText(/^Peringkat \d+$/)
      .map((el) => el.getAttribute("aria-label"));
    expect(ranks).toEqual(["Peringkat 1", "Peringkat 1", "Peringkat 3"]);
    expect(within(list).queryByText("Contoh")).toBeNull();
    expect(within(list).getAllByText("Kamu")).toHaveLength(1);
  });

  it("counts a member's words of the period and shows the others at 0", async () => {
    const group = circle({
      members: [member(ME_ID), member("hafiz-rahman")],
      words: [words(ME_ID, "2026-11-10", 900), words(ME_ID, "2026-11-21", 40)],
    });
    render(<CircleBoard group={group} reader={ME_ID} />);
    const list = await screen.findByRole("list", { name: "Peringkat leaderboard" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(2);
    expect(within(list).getByText("940 kata")).toBeTruthy();
    expect(within(list).getByText("0 kata")).toBeTruthy();
  });

  it("shows no ranking before a challenge starts", async () => {
    const group = circle({ kind: "challenge", startsOn: "2026-12-01", endsOn: "2027-01-14" });
    render(<CircleBoard group={group} reader={ME_ID} />);
    expect(await screen.findByText(/Tantangan dimulai 1 Desember 2026/)).toBeTruthy();
  });
});

describe("a finished challenge", () => {
  const finished = () =>
    circle({
      id: "tantangan",
      kind: "challenge",
      startsOn: "2026-09-01",
      endsOn: "2026-10-15",
      members: [
        member(ME_ID, { board: true, boardSince: "2026-09-01" }),
        member("hafiz-rahman", { board: true, boardSince: "2026-09-01" }),
      ],
      words: [words(ME_ID, "2026-09-10", 300), words("hafiz-rahman", "2026-09-12", 800)],
    });

  it("freezes its result once and shows the archive", async () => {
    writingGroups.write([finished()]);
    render(<CircleBoard group={writingGroups.read()[0]} reader={ME_ID} />);
    expect(await screen.findByText("Hasil akhir tantangan")).toBeTruthy();
    const stored = writingGroups.read()[0].finalBoard;
    expect(stored?.map((row) => [row.authorId, row.words, row.rank])).toEqual([
      ["hafiz-rahman", 800, 1],
      [ME_ID, 300, 2],
    ]);
  });

  it("keeps a frozen line but forgets who it was when that person leaves", async () => {
    writingGroups.write([finished()]);
    render(<CircleBoard group={writingGroups.read()[0]} reader={ME_ID} />);
    await screen.findByText("Hasil akhir tantangan");
    expect(removeGroupMember("tantangan", ME_ID).ok).toBe(true);
    const rows = writingGroups.read()[0].finalBoard!;
    expect(rows.find((row) => row.words === 300)).toMatchObject({ authorId: null, name: "" });
    cleanup();
    render(<CircleBoard group={writingGroups.read()[0]} reader="hafiz-rahman" />);
    expect(await screen.findByText("Anggota yang keluar")).toBeTruthy();
  });
});
