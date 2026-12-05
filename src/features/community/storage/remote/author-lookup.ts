import { readSupabasePublicEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/client";
import { registerAuthors } from "../../post-model";
import type { Author } from "../../types";
import { authorFromProfile, PROFILE_SUMMARY_COLUMNS, type ProfileSummaryRow } from "./row-mapping";

const USERNAME = /^[a-z0-9_.]{1,30}$/;

/**
 * Finds a writer by username in the public profile view, for a profile page whose writer has not
 * been seen in a post or circle yet. Registers the result so `authorByHandle` finds it. Returns
 * null when there is no such writer, no backend, or the request fails.
 */
export async function lookupAuthorByHandle(handle: string): Promise<Author | null> {
  if (!USERNAME.test(handle) || !readSupabasePublicEnv()) return null;
  try {
    const { data, error } = await createClient()
      .from("public_profiles")
      .select(PROFILE_SUMMARY_COLUMNS)
      .eq("username", handle)
      .maybeSingle();
    if (error || !data) return null;
    const author = authorFromProfile(data as ProfileSummaryRow);
    registerAuthors([author]);
    return author;
  } catch {
    return null;
  }
}

/**
 * Searches registered writers in `public_profiles` by username or public display name.
 * Private profiles only match by username so a hidden display name cannot be inferred via search.
 */
export async function searchAuthors(
  query: string,
  sampleAuthors: readonly Author[] = [],
): Promise<Author[]> {
  const clean = query.trim().replace(/^@+/, "").toLowerCase();
  const term = clean.replace(/[,()*"]/g, "").trim();
  if (!term) return [];

  const matchedSamples = sampleAuthors.filter(
    (a) =>
      a.handle.toLowerCase().includes(term) || (!a.private && a.name.toLowerCase().includes(term)),
  );

  if (!readSupabasePublicEnv()) return matchedSamples;

  const escaped = term.replace(/[\\%_]/g, "\\$&");
  const { data, error } = await createClient()
    .from("public_profiles")
    .select(PROFILE_SUMMARY_COLUMNS)
    .or(`username.ilike.%${escaped}%,and(is_private.eq.false,display_name.ilike.%${escaped}%)`)
    .limit(20);
  if (error) throw new Error(error.message, { cause: error });

  const remote = ((data ?? []) as ProfileSummaryRow[]).map(authorFromProfile);
  registerAuthors(remote);
  const seen = new Set(remote.map((a) => a.id));
  return [...remote, ...matchedSamples.filter((a) => !seen.has(a.id))];
}
