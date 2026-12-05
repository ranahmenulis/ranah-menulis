import { afterEach, describe, expect, it } from "vitest";
import { areasFor, canAccess } from "@/features/kelola/access";
import {
  catalogCounts,
  visibleRegistrationCount,
} from "@/features/projects/components/catalog-hero";
import { projectFixtures } from "@/features/projects/fixtures/all-projects";
import {
  enableLegacyProjects,
  isLegacyCategory,
  isVisibleProjectCategory,
  showsLegacyProjects,
} from "@/features/projects/legacy-flag";
import { myProjects } from "@/features/projects/my-projects";
import {
  DEFAULT_FILTERS,
  filterProjects,
  parseFilters,
  resolveProjects,
} from "@/features/projects/project-model";
import type { RegistrationMap } from "@/features/projects/types";
import { folderMenu } from "@/features/studio/components/documents/folder-menu";
import { studioBook } from "@/features/studio/copy/book-id";
import { studioDocuments } from "@/features/studio/copy/documents-id";
import type { StudioFolder } from "@/features/studio/storage/document-store";
import { registration } from "./helpers";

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

  it("excludes legacy projects from CatalogHero counts and visible registrations", () => {
    enableLegacyProjects(true);
    const resolved = resolveProjects(projectFixtures, NOW);
    const allCounts = catalogCounts(resolved, NOW);
    const legacyProject = resolved.find((p) => isLegacyCategory(p.category))!;
    const kelasProject = resolved.find((p) => p.category === "kelas")!;
    const registrations: RegistrationMap = {
      [legacyProject.slug]: registration(legacyProject.slug),
      [kelasProject.slug]: registration(kelasProject.slug),
    };

    enableLegacyProjects(false);
    const hiddenCounts = catalogCounts(resolved, NOW);
    expect(hiddenCounts.open).toBeLessThan(allCounts.open);
    expect(visibleRegistrationCount(resolved, registrations, NOW)).toBe(1);
    expect(myProjects(resolved, registrations, []).map((r) => r.project.slug)).toEqual([
      kelasProject.slug,
    ]);
  });

  it("hides Send to Project on Studio book folders when disabled and restores it when enabled", () => {
    const book: StudioFolder = { id: "book-1", name: "Novel", createdAt: NOW, kind: "book" };
    const buildMenu = () =>
      folderMenu({
        folder: book,
        t: studioDocuments,
        book: studioBook,
        words: 500,
        onPending: () => {},
        onTrashBook: () => {},
      });

    enableLegacyProjects(false);
    expect(buildMenu().some((entry) => entry.id === "send")).toBe(false);

    enableLegacyProjects(true);
    expect(buildMenu().some((entry) => entry.id === "send")).toBe(true);
  });
});
