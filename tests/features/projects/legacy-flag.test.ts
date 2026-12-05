import { afterEach, describe, expect, it } from "vitest";
import { areasFor, canAccess } from "@/features/kelola/access";
import { projectFixtures } from "@/features/projects/fixtures/all-projects";
import {
  enableLegacyProjects,
  isLegacyCategory,
  isVisibleProjectCategory,
  showsLegacyProjects,
} from "@/features/projects/legacy-flag";
import {
  DEFAULT_FILTERS,
  filterProjects,
  parseFilters,
  resolveProjects,
} from "@/features/projects/project-model";

const NOW = Date.UTC(2026, 11, 5, 12, 0, 0);

afterEach(() => {
  enableLegacyProjects(true);
});

describe("legacy projects feature flag (FB-0412-03)", () => {
  it("hides Antologi, Solo, and Lomba by default outside test override", () => {
    enableLegacyProjects(null);
    expect(showsLegacyProjects()).toBe(false);
    expect(isLegacyCategory("antologi")).toBe(true);
    expect(isLegacyCategory("solo")).toBe(true);
    expect(isLegacyCategory("lomba")).toBe(true);
    expect(isLegacyCategory("kelas")).toBe(false);
    expect(isVisibleProjectCategory("antologi")).toBe(false);
    expect(isVisibleProjectCategory("solo")).toBe(false);
    expect(isVisibleProjectCategory("lomba")).toBe(false);
    expect(isVisibleProjectCategory("kelas")).toBe(true);
    expect(isVisibleProjectCategory("semua")).toBe(true);
  });

  it("filters out legacy projects from catalog listings when disabled", () => {
    enableLegacyProjects(false);
    const resolved = resolveProjects(projectFixtures, NOW);
    const visible = filterProjects(resolved, DEFAULT_FILTERS, NOW);
    expect(visible.length).toBeGreaterThan(0);
    expect(visible.every((p) => p.category === "kelas")).toBe(true);
  });

  it("falls back legacy URL category params to semua when disabled", () => {
    enableLegacyProjects(false);
    expect(parseFilters({ kategori: "antologi" }).category).toBe("semua");
    expect(parseFilters({ kategori: "solo" }).category).toBe("semua");
    expect(parseFilters({ kategori: "lomba" }).category).toBe("semua");
    expect(parseFilters({ kategori: "kelas" }).category).toBe("kelas");
  });

  it("hides Editor and Juri areas in Kelola when legacy projects are hidden", () => {
    enableLegacyProjects(false);
    const allRoles = [
      "super-admin",
      "administrator",
      "organizer",
      "editor",
      "juri",
      "mentor",
    ] as const;
    expect(canAccess(allRoles, "editor")).toBe(false);
    expect(canAccess(allRoles, "juri")).toBe(false);
    expect(canAccess(allRoles, "organizer")).toBe(true);
    expect(canAccess(allRoles, "mentor")).toBe(true);
    expect(canAccess(allRoles, "admin")).toBe(true);
    expect(areasFor(allRoles).map((a) => a.id)).toEqual(["organizer", "mentor", "admin"]);
  });

  it("restores legacy categories and Kelola areas when enabled", () => {
    enableLegacyProjects(true);
    expect(showsLegacyProjects()).toBe(true);
    expect(parseFilters({ kategori: "lomba" }).category).toBe("lomba");
    expect(canAccess(["super-admin"], "editor")).toBe(true);
    expect(canAccess(["super-admin"], "juri")).toBe(true);
  });
});
