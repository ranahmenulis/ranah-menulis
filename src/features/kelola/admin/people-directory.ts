"use client";

import { ME_ID } from "@/features/community/fixtures/authors";
import { registerAuthors } from "@/features/community/post-model";
import {
  authorFromProfile,
  type ProfileSummaryRow,
} from "@/features/community/storage/remote/row-mapping";
import { accountSession } from "@/features/studio/storage/store";
import { createLocalListStore, type RemoteListSync } from "@/lib/local-list-store";

/** One registered account as the management screens name it. */
export type Person = { id: string; name: string; handle: string };

/** Accounts read in one go. Past this the Admin list needs real paging; search covers the rest. */
export const DIRECTORY_LIMIT = 1000;

const isPerson = (value: unknown): value is Person => {
  if (typeof value !== "object" || value === null) return false;
  const p = value as Record<string, unknown>;
  return typeof p.id === "string" && typeof p.name === "string" && typeof p.handle === "string";
};

/**
 * Every registered account, read from `public_profiles` (name and username only, safe for any
 * signed-in reader). The signed-in account is stored as `ME_ID`, like every other Kelola list.
 * Nothing is written back and nothing is kept on the device: without a session the list is empty.
 */
export const directorySync: RemoteListSync<Person> = {
  async load() {
    const session = await accountSession();
    if (!session) return null;
    const { data, error } = await session.client
      .from("public_profiles")
      .select("id,display_name,username,country,is_private,avatar_path")
      .order("display_name", { ascending: true })
      .limit(DIRECTORY_LIMIT);
    if (error || !data) return [];
    const authors = (data as ProfileSummaryRow[]).map(authorFromProfile);
    // Community screens find these names too (`authorOf`).
    registerAuthors(authors);
    return authors.map((a) => ({
      id: a.id === session.userId ? ME_ID : a.id,
      name: a.name,
      handle: a.handle,
    }));
  },
  async save() {
    // Read-only: profiles are written by their owners.
  },
};

export const directory = createLocalListStore<Person>(
  "ranah.directory",
  isPerson,
  [],
  directorySync,
);

/** Subscribes a component to the account list so names fill in once it has loaded. */
export const usePeople = directory.use;
