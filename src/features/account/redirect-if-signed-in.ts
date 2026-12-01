import { redirect } from "next/navigation";
import { connection } from "next/server";
import { readSupabasePublicEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { ONBOARDING_HREF, safeNext, withNext } from "./redirect";

/**
 * Sign-in, sign-up, and forgot-password are for visitors. Someone already signed in is sent on
 * (server side, so the form never flashes): to where they were going, or to Mulai when the
 * profile is not finished. Any problem reading the session leaves the form in place.
 *
 * Do not use it on Verifikasi, Atur ulang sandi, or Mulai: those need the session.
 */
export async function redirectIfSignedIn(next: string | string[] | undefined): Promise<void> {
  if (!readSupabasePublicEnv()) return;
  const raw = Array.isArray(next) ? next[0] : next;
  let target: string;
  try {
    // Verifying the token reads the clock; wait for the request first (Next 16 prerendering).
    await connection();
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    const id = data?.claims?.sub;
    if (!id) return;
    const { data: profile } = await supabase
      .from("profiles")
      .select("onboarded_at")
      .eq("id", id)
      .maybeSingle();
    target = profile?.onboarded_at ? safeNext(raw) : withNext(ONBOARDING_HREF, raw);
  } catch {
    return;
  }
  // `redirect` throws, so it stays outside the try.
  redirect(target);
}
