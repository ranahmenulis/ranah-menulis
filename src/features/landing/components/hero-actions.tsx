"use client";

import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import type { CSSProperties } from "react";
import { ButtonLink } from "@/components/ui/button";
import { AFTER_AUTH_HREF, ONBOARDING_HREF, SIGN_UP_HREF } from "@/features/account/redirect";
import { useSession } from "@/lib/auth/session-context";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { AnchorButtonLink } from "./anchor-button-link";

/**
 * The hero buttons (1 Dec 2026). A visitor gets two with different jobs: start (sign up) and look
 * around (scrolls to the ecosystem section; the app has no guest entry). Someone signed in gets
 * one button into the app, because sign-up and sign-in screens are not for them.
 */
export function HeroActions({ copy }: { copy: Dictionary["landing"]["hero"] }) {
  const session = useSession();
  const signedIn = session?.status === "user";
  const signedInHref = session?.onboarded === false ? ONBOARDING_HREF : AFTER_AUTH_HREF;
  return (
    <div
      data-enter-item
      style={{ "--i": 1 } as CSSProperties}
      className="mt-8 flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row md:mt-9"
    >
      <ButtonLink
        id="hero-cta"
        href={signedIn ? signedInHref : SIGN_UP_HREF}
        size="hero"
        className="lp-btn w-full sm:w-auto"
      >
        {signedIn ? copy.ctaApp : copy.cta}
        <ArrowRight size={18} aria-hidden />
      </ButtonLink>
      {!signedIn && (
        <AnchorButtonLink
          href="#ekosistem"
          variant="text"
          size="hero"
          className="w-full bg-subtle px-7! text-ink! hover:bg-line active:no-underline sm:w-auto"
        >
          {copy.secondary}
        </AnchorButtonLink>
      )}
    </div>
  );
}
