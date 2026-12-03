import { describe, expect, it } from "vitest";
import { DEFAULT_ACCOUNT, mergeAccount, parseAccount } from "@/features/account/account-model";
import { accountToUpdate } from "@/features/account/profile-mapping";

describe("account tours", () => {
  it("starts empty, also for accounts saved before tours existed", () => {
    expect(DEFAULT_ACCOUNT.prefs.tours).toEqual({});
    const old = parseAccount(JSON.stringify({ prefs: { showStreak: true } }));
    expect(old.prefs.tours).toEqual({});
    expect(old.prefs.showStreak).toBe(true);
  });

  it("reads stored tours and drops what it does not know", () => {
    const account = parseAccount(
      JSON.stringify({ prefs: { tours: { notes: "completed", ghost: "completed", post: 3 } } }),
    );
    expect(account.prefs.tours).toEqual({ notes: "completed" });
  });

  it("merges one tour without losing the others or other prefs", () => {
    const base = mergeAccount(DEFAULT_ACCOUNT, { prefs: { tours: { notes: "completed" } } });
    const next = mergeAccount(base, { prefs: { tours: { streak: "skipped" }, showStreak: true } });
    expect(next.prefs.tours).toEqual({ notes: "completed", streak: "skipped" });
    expect(next.prefs.showStreak).toBe(true);
  });

  it("is written with the rest of the prefs to the profile row", () => {
    const account = mergeAccount(DEFAULT_ACCOUNT, { prefs: { tours: { post: "skipped" } } });
    const { prefs } = accountToUpdate(account);
    expect(prefs.tours).toEqual({ post: "skipped" });
  });
});
