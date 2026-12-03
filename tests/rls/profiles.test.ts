import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { admin, anonClient, cleanupTestUsers, createTestUser, type TestUser } from "./helpers";

describe("RLS: profiles", () => {
  let a: TestUser;
  let b: TestUser;

  beforeAll(async () => {
    a = await createTestUser("a");
    b = await createTestUser("b");
  });
  afterAll(cleanupTestUsers);

  it("creates a profile for every new account and no platform role", async () => {
    const profile = await admin.from("profiles").select("id").eq("id", a.id);
    expect(profile.data).toHaveLength(1);
    const roles = await admin.from("platform_roles").select("role").eq("user_id", a.id);
    expect(roles.data).toHaveLength(0);
  });

  it("keeps the full profile row from visitors and other users", async () => {
    await admin
      .from("profiles")
      .update({ timezone: "Asia/Jakarta", prefs: { showStreak: true } })
      .eq("id", b.id);
    const guest = await anonClient().from("profiles").select("prefs, timezone").eq("id", b.id);
    expect(guest.data ?? []).toHaveLength(0);
    const other = await a.client.from("profiles").select("prefs, timezone").eq("id", b.id);
    expect(other.data ?? []).toHaveLength(0);
    const own = await b.client.from("profiles").select("prefs, timezone").eq("id", b.id);
    expect(own.data).toHaveLength(1);
    expect(own.data?.[0]?.timezone).toBe("Asia/Jakarta");
    expect(own.data?.[0]?.prefs).toEqual({ showStreak: true });
    // Later tests expect B to start with no preferences.
    await admin.from("profiles").update({ prefs: {} }).eq("id", b.id);
  });

  it("shows anyone the public columns of a profile, never its preferences", async () => {
    await admin
      .from("profiles")
      .update({ username: `rls${b.id.slice(0, 8)}`, bio: "bio B", is_private: false })
      .eq("id", b.id);
    const seen = await anonClient().from("public_profiles").select("*").eq("id", b.id);
    expect(seen.error).toBeNull();
    expect(seen.data).toHaveLength(1);
    const row = seen.data?.[0] ?? {};
    expect(row.bio).toBe("bio B");
    expect(row.is_private).toBe(false);
    expect(Object.keys(row).sort()).toEqual(
      ["avatar_path", "bio", "country", "display_name", "id", "is_private", "username"].sort(),
    );
  });

  it("withholds the bio of a private profile from everyone but its owner (and approved followers)", async () => {
    const res = await b.client
      .from("profiles")
      .update({ is_private: true })
      .eq("id", b.id)
      .select();
    expect(res.error).toBeNull();
    // Visitors and users who do not follow B see no bio (migration 0019 keeps it for the owner).
    for (const client of [anonClient(), a.client]) {
      const seen = await client
        .from("public_profiles")
        .select("username, bio, is_private")
        .eq("id", b.id);
      expect(seen.data?.[0]).toMatchObject({ bio: null, is_private: true });
      expect(seen.data?.[0]?.username).toBeTruthy();
    }
    const ownView = await b.client
      .from("public_profiles")
      .select("bio, is_private")
      .eq("id", b.id)
      .single();
    expect(ownView.data).toMatchObject({ bio: "bio B", is_private: true });
    const own = await b.client.from("profiles").select("bio, is_private").eq("id", b.id).single();
    expect(own.data).toMatchObject({ bio: "bio B", is_private: true });
    await b.client.from("profiles").update({ is_private: false }).eq("id", b.id);
  });

  it("does not let anyone write through the public view", async () => {
    for (const client of [anonClient(), a.client]) {
      const res = await client.from("public_profiles").update({ display_name: "x" }).eq("id", b.id);
      expect(res.error).not.toBeNull();
    }
    const after = await admin.from("profiles").select("display_name").eq("id", b.id).single();
    expect(after.data?.display_name).not.toBe("x");
  });

  it("lets a user edit their own profile", async () => {
    const res = await a.client.from("profiles").update({ bio: "bio A" }).eq("id", a.id).select();
    expect(res.error).toBeNull();
    expect(res.data).toHaveLength(1);
  });

  it("does not let user A edit user B's profile", async () => {
    const res = await a.client.from("profiles").update({ bio: "hijacked" }).eq("id", b.id).select();
    expect(res.data ?? []).toHaveLength(0);
    const after = await admin.from("profiles").select("bio").eq("id", b.id).single();
    expect(after.data?.bio).not.toBe("hijacked");
  });

  it("does not let a user move their profile to another id", async () => {
    const res = await a.client.from("profiles").update({ id: b.id }).eq("id", a.id).select();
    expect(res.data ?? []).toHaveLength(0);
  });

  it("does not let anonymous visitors edit profiles", async () => {
    const res = await anonClient().from("profiles").update({ bio: "anon" }).eq("id", b.id).select();
    expect(res.data ?? []).toHaveLength(0);
  });

  it("does not let clients insert or delete profiles", async () => {
    const insert = await a.client.from("profiles").insert({ id: crypto.randomUUID() });
    expect(insert.error).not.toBeNull();
    const del = await a.client.from("profiles").delete().eq("id", b.id).select();
    expect(del.data ?? []).toHaveLength(0);
    const still = await admin.from("profiles").select("id").eq("id", b.id);
    expect(still.data).toHaveLength(1);
  });

  it("lets a user save their own preferences and onboarding time", async () => {
    const prefs = { showStreak: true, writing: { mode: "standard" } };
    const res = await a.client
      .from("profiles")
      .update({ prefs, onboarded_at: new Date().toISOString() })
      .eq("id", a.id)
      .select("prefs, onboarded_at");
    expect(res.error).toBeNull();
    expect(res.data?.[0]?.prefs).toEqual(prefs);
    expect(res.data?.[0]?.onboarded_at).not.toBeNull();
  });

  it("does not let user A change user B's preferences", async () => {
    const res = await a.client
      .from("profiles")
      .update({ prefs: { showStreak: true } })
      .eq("id", b.id)
      .select();
    expect(res.data ?? []).toHaveLength(0);
    const after = await admin.from("profiles").select("prefs").eq("id", b.id).single();
    expect(after.data?.prefs).toEqual({});
  });

  it("rejects preferences that are not an object or are too large", async () => {
    const notObject = await a.client
      .from("profiles")
      .update({ prefs: [1] })
      .eq("id", a.id);
    expect(notObject.error).not.toBeNull();
    const huge = await a.client
      .from("profiles")
      .update({ prefs: { blob: "x".repeat(9000) } })
      .eq("id", a.id);
    expect(huge.error).not.toBeNull();
  });

  it("only lets a profile point its photo at its own folder", async () => {
    const own = await a.client
      .from("profiles")
      .update({ avatar_path: `${a.id}/avatar.webp` })
      .eq("id", a.id);
    expect(own.error).toBeNull();
    const other = await a.client
      .from("profiles")
      .update({ avatar_path: `${b.id}/avatar.webp` })
      .eq("id", a.id);
    expect(other.error).not.toBeNull();
  });

  it("enforces the profile constraints", async () => {
    const badName = await a.client
      .from("profiles")
      .update({ username: "Bad Name!" })
      .eq("id", a.id);
    expect(badName.error).not.toBeNull();
    const badCountry = await a.client.from("profiles").update({ country: "US" }).eq("id", a.id);
    expect(badCountry.error).not.toBeNull();
  });

  it("syncs locale and terms_accepted_at from signup user_metadata into profiles.prefs", async () => {
    const termsAt = "2026-12-03T10:00:00.000Z";
    const c = await createTestUser("signup-prefs", {
      locale: "en",
      terms_accepted_at: termsAt,
    });
    const own = await c.client.from("profiles").select("prefs").eq("id", c.id).single();
    expect(own.error).toBeNull();
    expect(own.data?.prefs).toEqual({ locale: "en", termsAcceptedAt: termsAt });

    const other = await a.client.from("profiles").select("prefs").eq("id", c.id);
    expect(other.data ?? []).toHaveLength(0);
  });
});
