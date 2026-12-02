import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { internalPath, ONBOARDING_HREF, withNext } from "@/features/account/redirect";
import { createClient } from "@/lib/supabase/server";

const OTP_TYPES: readonly EmailOtpType[] = [
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
];

const isOtpType = (value: string | null): value is EmailOtpType =>
  value !== null && (OTP_TYPES as readonly string[]).includes(value);

/**
 * The page an email link or OAuth flow opens. Supports both PKCE (`?code=`) and cross-browser
 * email templates (`?token_hash=&type=`), then sends the reader on to `next` (or to `/mulai` when
 * `onboarding=1` and the profile is not yet finished). An expired link, one opened in another
 * browser (PKCE), or missing parameters goes to `fail`.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const rawNext = internalPath(searchParams.get("next"), "/beranda");
  const next = rawNext.split(/[?#]/)[0] === "/" ? "/beranda" : rawNext;
  const fail = internalPath(searchParams.get("fail"), "/masuk");
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const otpType = searchParams.get("type");
  const hasOtp = Boolean(tokenHash && isOtpType(otpType));
  if (!code && !hasOtp) return NextResponse.redirect(`${origin}${fail}`);
  try {
    const supabase = await createClient();
    const { data, error } = hasOtp
      ? await supabase.auth.verifyOtp({ token_hash: tokenHash!, type: otpType as EmailOtpType })
      : await supabase.auth.exchangeCodeForSession(code!);
    if (error) return NextResponse.redirect(`${origin}${fail}`);
    if (searchParams.get("onboarding") === "1" && data.user?.id) {
      const profile = await supabase
        .from("profiles")
        .select("onboarded_at")
        .eq("id", data.user.id)
        .maybeSingle();
      if (!profile.data?.onboarded_at) {
        const dest = withNext(ONBOARDING_HREF, next === "/beranda" ? null : next);
        return NextResponse.redirect(`${origin}${dest}`);
      }
    }
    return NextResponse.redirect(`${origin}${next}`);
  } catch {
    return NextResponse.redirect(`${origin}${fail}`);
  }
}
