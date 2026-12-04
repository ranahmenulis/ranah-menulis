import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const session = vi.hoisted(() => ({ current: null as unknown }));
vi.mock("@/features/studio/storage/store", () => ({ accountSession: async () => session.current }));

import { ME_ID } from "@/features/community/fixtures/authors";
import { enableSampleContent } from "@/features/community/sample-content";
import { listPeople, personLabel, personName, personById } from "@/features/kelola/admin/people";
import { directory, directorySync } from "@/features/kelola/admin/people-directory";
import { userRows } from "@/features/kelola/admin/user-model";

const WAFIY = "11111111-1111-4111-8111-111111111111";
const ME = "22222222-2222-4222-8222-222222222222";
const STRANGER = "33333333-3333-4333-8333-333333333333";

function clientWith(rows: unknown[]) {
  const query = {
    select: () => query,
    order: () => query,
    limit: async () => ({ data: rows, error: null }),
  };
  return { from: () => query };
}

const rows = [
  { id: WAFIY, display_name: "Wafiy", username: "wafiy", country: "ID" },
  { id: ME, display_name: "Akun Seed", username: "seed", country: "ID" },
];

describe("account directory", () => {
  beforeEach(() => {
    session.current = null;
    directory.reset();
  });
  afterEach(() => enableSampleContent());

  it("is unknown (null) without a session, never an invented list", async () => {
    expect(await directorySync.load()).toBeNull();
  });

  it("reads every registered account and stores the signed-in one as ME_ID", async () => {
    session.current = { client: clientWith(rows), userId: ME };
    const people = await directorySync.load();
    expect(people).toEqual([
      { id: WAFIY, name: "Wafiy", handle: "wafiy" },
      { id: ME_ID, name: "Akun Seed", handle: "seed" },
    ]);
  });

  it("lists real accounts and no dummy authors when samples are off", async () => {
    enableSampleContent(false);
    session.current = { client: clientWith(rows), userId: ME };
    await directory.refresh();
    expect(listPeople().map((p) => p.name)).toEqual(["Wafiy", "Akun Seed"]);
    expect(personById(WAFIY)?.handle).toBe("wafiy");
  });

  it("builds Admin rows for real accounts and matches their roles", async () => {
    enableSampleContent(false);
    session.current = { client: clientWith(rows), userId: ME };
    await directory.refresh();
    const list = userRows(
      [{ userId: WAFIY, role: "super-admin", grantedBy: "penyiapan-awal", at: 1 }],
      [],
    );
    expect(list.find((u) => u.name === "Wafiy")?.roles).toEqual(["super-admin"]);
    expect(list.find((u) => u.id === ME_ID)?.roles).toEqual([]);
  });

  it("never shows a bare id for an account it does not know", () => {
    enableSampleContent(false);
    expect(personLabel(STRANGER)).toBe("Pengguna");
    expect(personLabel(STRANGER, "en")).toBe("User");
    expect(personName(undefined)).toBe("Pengguna");
    expect(personName(STRANGER, "en")).toBe("User");
  });
});
