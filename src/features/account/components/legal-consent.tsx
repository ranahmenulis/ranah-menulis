"use client";

import type { MouseEvent } from "react";
import { CheckChoice } from "@/components/ui/choice";
import { TextLink } from "@/components/ui/text-link";
import { COMMUNITY_GUIDELINES_HREF, TERMS_HREF } from "@/features/legal/routes";
import { useT } from "@/lib/i18n/provider";

const stop = (event: MouseEvent) => event.stopPropagation();

/** Clickable Terms of Service and Community Guidelines links shared by Daftar and Mulai. */
export function LegalConsentLinks() {
  const { signUp } = useT().account;
  return (
    <>
      <TextLink
        href={TERMS_HREF}
        target="_blank"
        rel="noopener noreferrer"
        prose
        onClick={stop}
        className="font-medium"
      >
        {signUp.agreeTerms}
      </TextLink>
      {signUp.agreeBetween}
      <TextLink
        href={COMMUNITY_GUIDELINES_HREF}
        target="_blank"
        rel="noopener noreferrer"
        prose
        onClick={stop}
        className="font-medium"
      >
        {signUp.agreeGuidelines}
      </TextLink>
      {signUp.agreeAfter}
    </>
  );
}

/** Required consent checkbox with clickable legal links (`FB-0312-13`). */
export function LegalConsentField({
  checked,
  error,
  onChange,
}: {
  checked: boolean;
  error: boolean;
  onChange: (checked: boolean) => void;
}) {
  const t = useT().account;
  return (
    <div className="grid gap-2">
      <CheckChoice
        id="agree"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        aria-invalid={error || undefined}
        label={
          <>
            {t.signUp.agreeBefore}
            <LegalConsentLinks />
          </>
        }
      />
      {error && (
        <p role="alert" className="text-sm text-danger">
          {t.errors.agreeRequired}
        </p>
      )}
    </div>
  );
}
