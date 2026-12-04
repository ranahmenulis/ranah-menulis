"use client";

import { EmptyState } from "@/components/ui/states";
import { format, useT } from "@/lib/i18n/provider";
import { useFormat } from "@/lib/i18n/use-format";
import { versionSizeText } from "@/features/projects/submission-text";
import { StatusSubmission } from "@/components/ui/status-submission";
import { formatProjectDateTime } from "@/features/projects/project-model";
import { paymentState } from "@/features/projects/payment-model";
import type { Submission } from "@/features/projects/submission-types";
import type { Project, Registration } from "@/features/projects/types";
import { personLabel } from "../../admin/people";
import { usePeople } from "../../admin/people-directory";
import { listCardClass } from "../../components/list-card";

/** Who registered for this project across accounts (or on this device in offline/test mode). */
export function ParticipantsTab({
  project,
  registration,
  registrations,
  now,
}: {
  project: Project;
  registration?: Registration;
  registrations?: readonly Registration[];
  now: number;
}) {
  const t = useT().kelolaOrganizer.people;
  const f = useFormat();
  usePeople();
  const list = registrations ?? (registration ? [registration] : []);
  return (
    <section aria-labelledby="peserta-title" className="grid max-w-170 gap-4">
      <h2 id="peserta-title" className="heading-md">
        {t.participantsTitle}
      </h2>
      <p className="text-sm text-ink-muted">{t.participantsNote}</p>
      {list.length === 0 ? (
        <EmptyState>{t.participantsEmpty}</EmptyState>
      ) : (
        <ul className={listCardClass}>
          {list.map((item, index) => (
            <li
              key={
                item.userId
                  ? `${item.userId}-${item.registeredAt}`
                  : `${item.registeredAt}-${index}`
              }
              className="grid gap-1 border-b border-line py-3"
            >
              <span className="font-medium wrap-anywhere">
                {item.userId ? personLabel(item.userId, f.locale) : t.registrant}
              </span>
              <span className="text-sm text-ink-muted">
                {paymentState(item, now) === "lunas" || item.status === "terdaftar"
                  ? t.registered
                  : t.waiting}{" "}
                · {formatProjectDateTime(item.registeredAt, project.timeZone, f.locale)}
                {item.packageName ? ` · ${format(t.package, { name: item.packageName })}` : ""}
              </span>
              <span className="text-xs text-ink-muted">
                {format(t.terms, { version: item.termsVersion })}
                {item.termsVersion !== project.terms.version &&
                  format(t.termsNow, { version: project.terms.version })}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** The work sent to the project, read-only. Reviewing happens in the Editor, Mentor and Judge areas. */
export function WorksTab({ project, works }: { project: Project; works: Submission[] }) {
  const t = useT().kelolaOrganizer.people;
  const f = useFormat();
  return (
    <section aria-labelledby="kiriman-title" className="grid max-w-170 gap-4">
      <h2 id="kiriman-title" className="heading-md">
        {t.worksTitle}
      </h2>
      {works.length === 0 ? (
        <EmptyState>{t.worksEmpty}</EmptyState>
      ) : (
        <ul aria-label={t.worksList} className={listCardClass}>
          {works.map((work) => (
            <li
              key={work.id}
              className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 border-b border-line py-3"
            >
              <span className="grid min-w-0 gap-0.5">
                <span className="font-medium wrap-anywhere">{work.title}</span>
                <span className="text-xs text-ink-muted">
                  {formatProjectDateTime(work.submittedAt, project.timeZone, f.locale)} ·{" "}
                  {versionSizeText(work.versions.at(-1), f.locale)}
                </span>
              </span>
              <StatusSubmission status={work.status} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
