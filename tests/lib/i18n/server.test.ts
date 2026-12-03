import { beforeEach, describe, expect, it, vi } from "vitest";

let cookieValue: string | undefined;
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (name === "locale" ? { value: cookieValue } : undefined),
  }),
  headers: async () => new Headers(),
}));
// `cache` memoizes per request on the server; in a test every call must read the cookie again.
vi.mock("react", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react")>()),
  cache: <T extends (...args: never[]) => unknown>(fn: T) => fn,
}));

import { getLocale, hasChosenLocale } from "@/lib/i18n/server";

beforeEach(() => {
  cookieValue = undefined;
});

describe("hasChosenLocale", () => {
  it("is false for a visitor without the language cookie", async () => {
    expect(await hasChosenLocale()).toBe(false);
  });

  it("is true once a supported language is stored in cookie or DB account", async () => {
    cookieValue = "en";
    expect(await hasChosenLocale()).toBe(true);
    cookieValue = "id";
    expect(await hasChosenLocale()).toBe(true);
    cookieValue = undefined;
    expect(await hasChosenLocale("en")).toBe(true);
    expect(await getLocale("en")).toBe("en");
  });

  it("is false for a value that is not a supported language", async () => {
    cookieValue = "fr";
    expect(await hasChosenLocale()).toBe(false);
    expect(await hasChosenLocale("fr")).toBe(false);
    cookieValue = "";
    expect(await hasChosenLocale()).toBe(false);
  });
});
