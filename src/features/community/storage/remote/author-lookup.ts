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
