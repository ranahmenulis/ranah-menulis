"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";
import { useSession } from "@/lib/auth/session-context";
import { readSupabasePublicEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/client";
import { useLocale, useT } from "@/lib/i18n/provider";
import { useAccount, type AccountPatch, type AccountProfile } from "../account-store";
import { useHydrated } from "../hooks/use-hydrated";
import { useProfileForm } from "../hooks/use-profile-form";
import { useSaveProfile } from "../hooks/use-save-profile";
import { NEXT_PARAM, SIGN_IN_HREF, safeNext, withNext } from "../redirect";
import { ProfilePreviewAside } from "./auth-aside";
import { AuthPage } from "./auth-frame";
import { focusFirst } from "./email-field";
import { LegalConsentField } from "./legal-consent";
import { ProfileFields } from "./profile-fields";

function OnboardingForm({
  initial,
  needsTerms,
  hasLocale,
}: {
  initial: AccountProfile;
  needsTerms: boolean;
  hasLocale: boolean;
}) {
  const t = useT().account;
  const locale = useLocale();
  const router = useRouter();
  const toast = useToast();
  const next = useSearchParams().get(NEXT_PARAM);
  const form = useProfileForm(initial);
  const save = useSaveProfile(form);
  const [agreed, setAgreed] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const agreeError = needsTerms && submitted && !agreed;

  return (
    <form
      noValidate
      className="grid gap-8"
      onSubmit={async (event) => {
        event.preventDefault();
        setSubmitted(true);
        const profileValid = form.validate();
        if (!profileValid) return;
        if (needsTerms && !agreed) return focusFirst(["agree"]);
        if (busy) return;
        const prefsPatch: AccountPatch["prefs"] = {
          ...(needsTerms ? { termsAcceptedAt: new Date().toISOString() } : {}),
          ...(!hasLocale ? { locale } : {}),
        };
        setBusy(true);
        const { result, problem } = await save({
          finish: true,
          ...(Object.keys(prefsPatch).length > 0 ? { prefs: prefsPatch } : {}),
        });
        setBusy(false);
        // A taken username stays on this screen, on its field; anything else is said and the
        // reader moves on only when the profile was kept.
        if (result === "username-taken") return;
        if (problem) return toast({ message: problem, tone: "error" });
        router.refresh();
        router.push(safeNext(next));
      }}
    >
      <ProfilePreviewAside profile={form.values} />
      <ProfileFields form={form} showCountry={false} />
      {needsTerms && (
        <LegalConsentField
          checked={agreed}
          error={agreeError}
          onChange={(checked) => setAgreed(checked)}
        />
      )}
      <Button type="submit" disabled={busy}>
        {t.onboarding.submit}
      </Button>
    </form>
  );
}

/**
 * Lengkapi profil, right after the email is verified (PLT-02). Name and username are required; the
 * rest can wait. It opens on the account that sign-up just made, and on the dummy reader when
 * opened directly.
 */
export function OnboardingView() {
  const t = useT().account;
  const router = useRouter();
  const next = useSearchParams().get(NEXT_PARAM);
  const session = useSession();
  const hydrated = useHydrated();
  const { profile, prefs } = useAccount();
  const visitor = session?.status === "guest";

  // The profile belongs to an account: a visitor (an old link, a signed-out tab) signs in first.
  // When Supabase is configured, verify there is no fresh browser session waiting for router.refresh().
  useEffect(() => {
    if (!visitor) return;
    let active = true;
    async function check() {
      if (readSupabasePublicEnv()) {
        try {
          const { data } = await createClient().auth.getSession();
          if (data.session) {
            if (active) router.refresh();
            return;
          }
        } catch {
          // Fall through to sign-in redirect if session check fails.
        }
      }
      if (active) router.replace(withNext(SIGN_IN_HREF, next));
    }
    void check();
    return () => {
      active = false;
    };
  }, [visitor, router, next]);

  return (
    <AuthPage title={t.onboarding.title} subtitle={t.onboarding.subtitle}>
      {hydrated && !visitor ? (
        <OnboardingForm
          initial={profile}
          needsTerms={!prefs.termsAcceptedAt}
          hasLocale={Boolean(prefs.locale)}
        />
      ) : (
        <div className="grid gap-6" aria-hidden>
          <Skeleton className="size-22 rounded-full" />
          <Skeleton className="h-11" />
          <Skeleton className="h-11" />
        </div>
      )}
    </AuthPage>
  );
}
