"use client";

import { Info } from "@phosphor-icons/react/dist/ssr";
import { Button, ButtonLink } from "@/components/ui/button";
import { TextLink } from "@/components/ui/text-link";
import { useToast } from "@/components/ui/toast";
import { COMMUNITY_GUIDELINES_HREF, TERMS_HREF, legalHref } from "@/features/legal/routes";
import { SUPPORT_EMAIL, SUPPORT_MAILTO } from "@/features/support/support-contact";
import { format, useLocale, useT } from "@/lib/i18n/provider";
import { saveAccountAsync, useAccount } from "../../account-store";
import { SettingRow, SettingRows } from "./setting-row";
import { SettingsSection } from "./settings-section";

/** About RanahMenulis (`FB-0312-13`, `FB-0312-14`): Community Guidelines, Terms of Service, consent status, and support email. */
export function AboutSection() {
  const { about, personal } = useT().account.settings;
  const locale = useLocale();
  const toast = useToast();
  const { termsAcceptedAt } = useAccount().prefs;
  const acceptedDate = termsAcceptedAt
    ? new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(
        new Date(termsAcceptedAt),
      )
    : null;

  async function acceptTerms() {
    const ok = await saveAccountAsync({
      prefs: { termsAcceptedAt: new Date().toISOString() },
    });
    toast({
      message: ok ? about.consentSaved : personal.failedRemote,
      tone: ok ? undefined : "error",
    });
  }

  return (
    <SettingsSection id="about" icon={Info} title={about.title} subtitle={about.subtitle}>
      <SettingRows>
        <SettingRow label={about.guidelinesLabel} hint={about.guidelinesHint}>
          <ButtonLink href={legalHref(COMMUNITY_GUIDELINES_HREF, "pengaturan")} variant="secondary">
            {about.guidelinesAction}
          </ButtonLink>
        </SettingRow>
        <SettingRow label={about.termsLabel} hint={about.termsHint}>
          <ButtonLink href={legalHref(TERMS_HREF, "pengaturan")} variant="secondary">
            {about.termsAction}
          </ButtonLink>
        </SettingRow>
        <SettingRow
          label={about.consentLabel}
          hint={
            acceptedDate
              ? format(about.consentAccepted, { date: acceptedDate })
              : about.consentMissing
          }
        >
          {acceptedDate ? (
            <span className="text-xs font-medium text-accent-ink">{about.consentBadge}</span>
          ) : (
            <Button variant="secondary" onClick={() => void acceptTerms()}>
              {about.consentAction}
            </Button>
          )}
        </SettingRow>
        <SettingRow label={about.supportLabel} hint={about.supportHint}>
          <TextLink href={SUPPORT_MAILTO} prose className="text-sm font-medium text-accent-ink">
            {SUPPORT_EMAIL}
          </TextLink>
        </SettingRow>
      </SettingRows>
    </SettingsSection>
  );
}
