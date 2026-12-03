"use client";

import { ArrowLeft, EnvelopeSimple, Scales, ShieldCheck } from "@phosphor-icons/react/dist/ssr";
import type { ReactNode } from "react";
import { cardClass } from "@/components/ui/card";
import { DisplayControls } from "@/components/ui/display-controls";
import { Wordmark } from "@/components/ui/logo";
import { TextLink } from "@/components/ui/text-link";
import { AFTER_AUTH_HREF, SETTINGS_HREF } from "@/features/account/redirect";
import { SUPPORT_EMAIL, SUPPORT_MAILTO } from "@/features/support/support-contact";
import { useSession } from "@/lib/auth/session-context";
import { cn } from "@/lib/cn";
import { useT } from "@/lib/i18n/provider";
import type { LegalListBlock } from "../copy/guidelines-id";
import { COMMUNITY_GUIDELINES_HREF, legalHref } from "../routes";

function LegalFrame({
  from,
  eyebrow,
  title,
  subtitle,
  intro,
  updatedAt,
  contactTitle,
  contactBody,
  children,
}: {
  from?: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  intro: readonly string[];
  updatedAt: string;
  contactTitle: string;
  contactBody: string;
  children: ReactNode;
}) {
  const { legal } = useT();
  const session = useSession();
  const signedIn = session?.status === "user";
  const fromSettings = from === "pengaturan";
  const backHref = fromSettings ? `${SETTINGS_HREF}#about` : signedIn ? AFTER_AUTH_HREF : "/";
  const backLabel = fromSettings
    ? legal.backToSettings
    : signedIn
      ? legal.backToApp
      : legal.backToHome;

  return (
    <div className="min-h-dvh bg-canvas text-ink">
      <header className="sticky top-0 z-20 border-b border-line bg-canvas/90 backdrop-blur">
        <div className="mx-auto flex h-[calc(3.5rem+var(--safe-top))] max-w-4xl items-center gap-4 px-4 pt-(--safe-top) md:px-8">
          <Wordmark href={signedIn ? AFTER_AUTH_HREF : "/"} height={28} />
          <span className="flex-1" />
          <DisplayControls />
        </div>
      </header>

      <main className="mx-auto grid max-w-4xl gap-8 px-4 py-8 pb-16 md:px-8 md:py-12">
        <div>
          <TextLink
            href={backHref}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-ink"
          >
            <ArrowLeft size={16} aria-hidden />
            {backLabel}
          </TextLink>
        </div>

        <header className="grid gap-3 border-b border-line pb-8">
          <p className="font-mono text-xs tracking-widest text-ink-muted uppercase">{eyebrow}</p>
          <h1 className="heading-xl">{title}</h1>
          <p className="text-lg font-medium text-accent-ink">{subtitle}</p>
          <div className="mt-2 grid gap-3 text-base leading-7 text-ink-soft">
            {intro.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
          <p className="mt-1 text-xs text-ink-muted">{updatedAt}</p>
        </header>

        {children}

        <aside className={cn(cardClass, "grid gap-2 bg-surface")}>
          <h2 className="flex items-center gap-2 heading-md">
            <EnvelopeSimple size={20} className="text-accent-ink" aria-hidden />
            {contactTitle}
          </h2>
          <p className="text-sm leading-6 text-ink-soft">
            {contactBody}{" "}
            <a href={SUPPORT_MAILTO} className="font-medium text-accent-ink underline">
              {SUPPORT_EMAIL}
            </a>
            .
          </p>
        </aside>
      </main>
    </div>
  );
}

function ListBlock({ block }: { block: LegalListBlock }) {
  const ListTag = block.ordered ? "ol" : "ul";
  return (
    <div className="grid gap-2.5 border-l-2 border-line pl-4">
      {block.heading && <h3 className="text-base font-semibold text-ink">{block.heading}</h3>}
      {block.intro && <p className="text-sm leading-6 text-ink-soft">{block.intro}</p>}
      {block.items.length > 0 && (
        <ListTag
          className={cn(
            "grid gap-1.5 pl-5 text-sm leading-6 text-ink-soft",
            block.ordered ? "list-decimal" : "list-disc",
          )}
        >
          {block.items.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ListTag>
      )}
      {block.outro?.map((paragraph, idx) => (
        <p key={idx} className="text-sm leading-6 text-ink-soft">
          {paragraph}
        </p>
      ))}
    </div>
  );
}

/** Full Community Guidelines view (`FB-0312-13`), accessible both publicly and from Settings. */
export function CommunityGuidelinesView({ from }: { from?: string }) {
  const g = useT().legal.guidelines;

  return (
    <LegalFrame
      from={from}
      eyebrow={g.brandEyebrow}
      title={g.title}
      subtitle={g.subtitle}
      intro={g.intro}
      updatedAt={g.updatedAt}
      contactTitle={g.contactTitle}
      contactBody={g.contactBody}
    >
      <nav aria-label={g.tocLabel} className={cn(cardClass, "grid gap-3")}>
        <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
          <ShieldCheck size={18} className="text-accent-ink" aria-hidden />
          {g.tocLabel}
        </h2>
        <ol className="grid gap-1.5 text-sm sm:grid-cols-2">
          {g.sections.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className="inline-flex items-baseline gap-2 text-ink-soft no-underline hover:text-ink hover:underline"
              >
                <span className="font-mono text-xs text-ink-muted">{section.number}</span>
                <span>{section.title}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="grid gap-8">
        {g.sections.map((section) => (
          <section
            key={section.id}
            id={section.id}
            aria-labelledby={`${section.id}-title`}
            className="grid scroll-mt-[calc(4.5rem+var(--safe-top))] gap-3 border-b border-line pb-8 last:border-b-0"
          >
            <div className="grid gap-1">
              <span className="font-mono text-xs text-accent-ink">{section.number}</span>
              <h2 id={`${section.id}-title`} className="heading-lg">
                {section.title}
              </h2>
              <p className="text-sm font-medium text-ink-muted">{section.tagline}</p>
            </div>

            {section.paragraphs.map((paragraph, idx) => (
              <p key={idx} className="text-sm leading-6 text-ink-soft">
                {paragraph}
              </p>
            ))}

            {section.listIntro && (
              <p className="text-sm font-medium text-ink">{section.listIntro}</p>
            )}

            {section.items && section.items.length > 0 && (
              <ul className="grid list-disc gap-1.5 pl-5 text-sm leading-6 text-ink-soft">
                {section.items.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            )}

            {section.subsections && section.subsections.length > 0 && (
              <div className="mt-2 grid gap-5">
                {section.subsections.map((sub, idx) => (
                  <ListBlock key={idx} block={sub} />
                ))}
              </div>
            )}

            {section.closing?.map((paragraph, idx) => (
              <p key={idx} className="text-sm leading-6 text-ink-soft">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </div>

      <section className={cn(cardClass, "grid gap-3 border-accent/30 bg-accent-subtle/40")}>
        <p className="font-mono text-xs tracking-widest text-accent-ink uppercase">
          {g.commitment.eyebrow}
        </p>
        <h2 className="heading-lg">{g.commitment.title}</h2>
        {g.commitment.paragraphs.map((paragraph, idx) => (
          <p key={idx} className="text-sm leading-6 text-ink-soft">
            {paragraph}
          </p>
        ))}
        <p className="pt-1 font-serif text-base font-medium text-ink italic">
          {g.commitment.motto}
        </p>
        <p className="text-sm font-medium text-ink">{g.commitment.signature}</p>
      </section>

      <p className="text-xs leading-5 text-ink-muted">{g.footerNote}</p>
    </LegalFrame>
  );
}

/** Baseline Terms of Service view linked from registration and Settings. */
export function TermsOfServiceView({ from }: { from?: string }) {
  const { terms, termsDraftNotice } = useT().legal;
  const fromProp = from === "pengaturan" ? "pengaturan" : undefined;

  return (
    <LegalFrame
      from={from}
      eyebrow={terms.brandEyebrow}
      title={terms.title}
      subtitle={terms.subtitle}
      intro={terms.intro}
      updatedAt={terms.updatedAt}
      contactTitle={terms.contactTitle}
      contactBody={terms.contactBody}
    >
      <p className="flex items-start gap-2.5 rounded-xl border border-line bg-subtle px-4 py-3 text-sm text-ink-soft">
        <Scales size={18} className="mt-0.5 shrink-0 text-accent-ink" aria-hidden />
        <span>{termsDraftNotice}</span>
      </p>

      <div className="grid gap-8">
        {terms.sections.map((section) => (
          <section
            key={section.id}
            id={section.id}
            aria-labelledby={`${section.id}-title`}
            className="grid gap-3 border-b border-line pb-8 last:border-b-0"
          >
            <div className="grid gap-1">
              <span className="font-mono text-xs text-accent-ink">{section.number}</span>
              <h2 id={`${section.id}-title`} className="heading-lg">
                {section.title}
              </h2>
            </div>
            {section.paragraphs.map((paragraph, idx) => (
              <p key={idx} className="text-sm leading-6 text-ink-soft">
                {paragraph}
              </p>
            ))}
            {section.items && section.items.length > 0 && (
              <ul className="grid list-disc gap-1.5 pl-5 text-sm leading-6 text-ink-soft">
                {section.items.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      <div>
        <TextLink
          href={legalHref(COMMUNITY_GUIDELINES_HREF, fromProp)}
          className="text-sm font-medium text-accent-ink underline"
        >
          {terms.guidelinesLinkLabel}
        </TextLink>
      </div>
    </LegalFrame>
  );
}
