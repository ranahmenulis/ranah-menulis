import { describe, expect, it } from "vitest";
import {
  TOUR_IDS,
  dueTour,
  mergeTours,
  parseTours,
  settleTour,
  tourOfPage,
  type TourId,
} from "@/features/tour/tour-state";

const none = new Set<TourId>();
const asked = (...ids: TourId[]) => new Set<TourId>(ids);

describe("parseTours", () => {
  it("reads only known tours with a known status", () => {
    expect(
      parseTours({ notes: "completed", streak: "skipped", post: "done", ghost: "completed" }),
    ).toEqual({ notes: "completed", streak: "skipped" });
  });

  it("is empty for anything that is not an object", () => {
    for (const value of [null, undefined, 7, "x", [], ["notes"]]) {
      expect(parseTours(value)).toEqual({});
    }
  });
});

describe("settleTour and mergeTours", () => {
  it("never turns a completed tour into a skipped one", () => {
    expect(settleTour("completed", "skipped")).toBe("completed");
    expect(settleTour("skipped", "completed")).toBe("completed");
    expect(settleTour(undefined, "skipped")).toBe("skipped");
  });

  it("merges one tour at a time and keeps the others", () => {
    const merged = mergeTours({ notes: "completed" }, { streak: "skipped" });
    expect(merged).toEqual({ notes: "completed", streak: "skipped" });
    expect(mergeTours({ notes: "completed" }, undefined)).toEqual({ notes: "completed" });
  });
});

describe("dueTour", () => {
  it("opens the tour of the page the reader reached for the first time", () => {
    expect(dueTour("/beranda", {}, none, none)).toBe("ecosystem");
    expect(dueTour("/studio", {}, none, none)).toBe("notes");
    expect(dueTour("/studio/streak", {}, none, none)).toBe("streak");
    expect(dueTour("/studio/statistik", {}, none, none)).toBe("statistics");
    expect(dueTour("/jelajahi", {}, none, none)).toBe("post");
    expect(dueTour("/grup", {}, none, none)).toBe("circle");
    expect(dueTour("/projects", {}, none, none)).toBe("projects");
  });

  it("is quiet on pages with no tour and on sub pages of a tour page", () => {
    expect(dueTour("/tersimpan", {}, none, none)).toBeNull();
    expect(dueTour("/studio/baru", {}, none, none)).toBeNull();
    expect(dueTour("/projects/kelas-cerpen", {}, none, none)).toBeNull();
    expect(dueTour("/grup/undangan/abc", {}, none, none)).toBeNull();
  });

  it("does not open a finished, skipped, or already shown tour", () => {
    expect(dueTour("/studio", { notes: "completed" }, none, none)).toBeNull();
    expect(dueTour("/studio", { notes: "skipped" }, none, none)).toBeNull();
    expect(dueTour("/studio", {}, none, asked("notes"))).toBeNull();
  });

  it("opens the leaderboard only when its block asked for it on a circle page", () => {
    expect(dueTour("/grup/g1", {}, none, none)).toBeNull();
    expect(dueTour("/grup/g1", {}, asked("leaderboard"), none)).toBe("leaderboard");
    expect(dueTour("/grup", {}, asked("leaderboard"), none)).toBe("circle");
    expect(dueTour("/tersimpan", {}, asked("leaderboard"), none)).toBeNull();
  });
});

describe("tourOfPage", () => {
  it("names the tour that belongs to the page, for the menu to list first", () => {
    expect(tourOfPage("/studio/streak")).toBe("streak");
    expect(tourOfPage("/grup/g1")).toBe("leaderboard");
    expect(tourOfPage("/beranda")).toBe("ecosystem");
    expect(tourOfPage("/tersimpan")).toBeNull();
  });

  it("covers every tour exactly once", () => {
    const pages = [
      "/beranda",
      "/studio",
      "/studio/streak",
      "/studio/statistik",
      "/jelajahi",
      "/grup",
      "/grup/x",
      "/projects",
    ];
    expect(pages.map(tourOfPage).sort()).toEqual([...TOUR_IDS].sort());
  });
});
