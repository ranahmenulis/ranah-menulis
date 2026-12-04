import { ME_ID } from "@/features/community/fixtures/authors";
import { accountSession } from "@/features/studio/storage/store";

/**
 * The accounts registered in a class (status `terdaftar`), for the Mentor's roster. Policy
 * `project_registrations_select` already lets a Mentor assigned to the class (and its Organizer or
 * an Administrator) read every row of that class; anyone else only gets their own. The signed-in
 * account is `ME_ID`. Returns null without a session, so the screen knows the list is unknown
 * rather than empty.
 */
export async function loadClassParticipants(slug: string): Promise<string[] | null> {
  const session = await accountSession();
  if (!session) return null;
  const { data, error } = await session.client
    .from("project_registrations")
    .select("user_id")
    .eq("slug", slug)
    .eq("status", "terdaftar")
    .order("registered_at", { ascending: true })
    .limit(1000);
  if (error) throw new Error(error.message, { cause: error });
  return (data ?? []).map((r) => (r.user_id === session.userId ? ME_ID : (r.user_id as string)));
}

/** How many accounts are registered in each of these classes; null without a session. */
export async function loadParticipantCounts(
  slugs: readonly string[],
): Promise<Record<string, number> | null> {
  const session = await accountSession();
  if (!session) return null;
  if (slugs.length === 0) return {};
  const { data, error } = await session.client
    .from("project_registrations")
    .select("slug")
    .in("slug", [...slugs])
    .eq("status", "terdaftar")
    .limit(5000);
  if (error) throw new Error(error.message, { cause: error });
  const counts: Record<string, number> = {};
  for (const r of data ?? []) counts[r.slug as string] = (counts[r.slug as string] ?? 0) + 1;
  return counts;
}
