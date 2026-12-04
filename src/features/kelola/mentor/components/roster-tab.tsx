import { format, useLocale, useT } from "@/lib/i18n/provider";
import { tableCardClass } from "../../components/list-card";
import { ErrorBanner, Notice, RetryButton, Skeleton } from "@/components/ui/states";
import type { AssignmentSubmission, ClassContent } from "@/features/projects/kelas/types";
import type { Project, Registration } from "@/features/projects/types";
import { personName } from "../../admin/people";
import { usePeople } from "../../admin/people-directory";
import { rosterRows } from "../mentor-queue";
import { useClassParticipants } from "../use-class-participants";

const th = "h-11 px-3 text-left text-xs font-medium text-ink-muted first:pl-0";
const td = "px-3 py-2 align-middle first:pl-0 tabular-nums";

/** Participants and how far each one is. Counts only: the passing rule is not decided (Q-27). */
export function RosterTab({
  project,
  content,
  submissions,
  registration,
  now,
}: {
  project: Project;
  content: ClassContent;
  submissions: AssignmentSubmission[];
  registration: Registration | undefined;
  now: number;
}) {
  const t = useT().kelolaMentor.roster;
  const locale = useLocale();
  usePeople();
  const participants = useClassParticipants(project.slug);
  const taken = project.quota?.taken;
  if (participants.status === "error") {
    return (
      <ErrorBanner action={<RetryButton onClick={participants.reload} />}>
        {t.loadFailed}
      </ErrorBanner>
    );
  }
  if (participants.status === "loading") return <Skeleton className="h-32 rounded-2xl" />;
  const ids = participants.status === "ready" ? participants.ids : null;
  const rows = rosterRows(content, submissions, registration, now, {
    participants: ids,
    nameOf: (id) => personName(id, locale),
  });
  return (
    <div className="grid gap-4">
      {rows.length === 0 ? (
        <p className="text-sm text-ink-muted">{ids ? t.emptyAccount : t.empty}</p>
      ) : (
        <div className={tableCardClass}>
          <table aria-label={t.tableLabel} className="w-full min-w-136 border-collapse text-sm">
            <thead>
              <tr className="border-b border-line">
                <th scope="col" className={th}>
                  {t.participant}
                </th>
                <th scope="col" className={`${th} text-right`}>
                  {t.done}
                </th>
                <th scope="col" className={`${th} text-right`}>
                  {t.repair}
                </th>
                <th scope="col" className={`${th} text-right`}>
                  {t.waiting}
                </th>
                <th scope="col" className={`${th} text-right`}>
                  {t.overdue}
                </th>
                <th scope="col" className={`${th} text-right`}>
                  {t.notYet}
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="min-h-11 border-b border-line">
                  <td className={`${td} font-medium wrap-anywhere`}>{row.name}</td>
                  <td className={`${td} text-right`}>
                    {format(t.doneOf, { done: String(row.selesai), total: String(row.total) })}
                  </td>
                  <td className={`${td} text-right`}>{row.perbaikan}</td>
                  <td className={`${td} text-right`}>{row.menunggu}</td>
                  <td className={`${td} text-right`}>{row.terlambat}</td>
                  <td className={`${td} text-right`}>{row.belum}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Notice>
        {ids
          ? t.noticeAccount
          : format(t.notice, {
              taken: taken !== undefined ? format(t.taken, { n: String(taken) }) : "",
            })}
      </Notice>
    </div>
  );
}
