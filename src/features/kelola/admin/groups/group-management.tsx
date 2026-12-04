"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Notice } from "@/components/ui/states";
import { useAccount } from "@/features/account/account-store";
import { personLabel } from "@/features/kelola/admin/people";
import { format, useLocale, useT } from "@/lib/i18n/provider";
import { ReasonDialog } from "@/features/kelola/components/reason-dialog";
import {
  deleteGroup,
  removeGroupMember,
  setGroupAdmin,
  setGroupOfficial,
  type GroupResult,
} from "@/features/community/groups/group-actions";
import { type GroupMember, type WritingGroup } from "@/features/community/groups/group-model";
import { GroupAccessPanel } from "./group-access-panel";
import { JoinRequestList } from "./join-request-list";
import { GroupSettingsDialog } from "@/features/community/groups/components/group-dialogs";
import { usePeople } from "@/features/kelola/admin/people-directory";

type ManagementAction =
  { type: "edit" | "delete" } | { type: "remove" | "revoke"; member: GroupMember };

export function GroupManagement({
  group,
  reader,
  platform,
  admin,
  onResult,
  onDeleted,
}: {
  group: WritingGroup;
  reader: string;
  platform: boolean;
  admin: boolean;
  onResult: (result: GroupResult, focus?: boolean) => void;
  onDeleted?: (result: GroupResult) => void;
}) {
  const t = useT().groups.manage;
  const locale = useLocale();
  usePeople();
  const account = useAccount();
  const reasonEmpty = useT().groups.messages.reasonEmpty;
  const [ask, setAsk] = useState<ManagementAction | null>(null);
  const close = () => setAsk(null);

  function complete(result: GroupResult, focus = false) {
    close();
    onResult(result, focus);
  }

  return (
    <section aria-labelledby="manage-group" className="grid gap-4 border-t border-line pt-5">
      <h2 id="manage-group" className="heading-md">
        {t.title}
      </h2>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" size="sm" onClick={() => setAsk({ type: "edit" })}>
          {t.edit}
        </Button>
        {platform && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onResult(setGroupOfficial(group.id, !group.official), true)}
          >
            {group.official ? t.officialRevoke : t.officialGrant}
          </Button>
        )}
        <Button variant="danger-text" size="sm" onClick={() => setAsk({ type: "delete" })}>
          {t.delete}
        </Button>
      </div>
      <GroupAccessPanel group={group} platform={platform} onResult={onResult} />
      {group.invites.length > 0 && (
        <p className="text-sm wrap-anywhere text-ink-muted">
          {format(t.waiting, {
            names: group.invites
              .map((invite) => personLabel(invite.authorId, locale, account))
              .join(", "),
          })}
        </p>
      )}
      <JoinRequestList group={group} onResult={onResult} />
      {!group.members.some((member) => member.admin) && <Notice>{t.noAdminNotice}</Notice>}
      {group.members.length ? (
        <ul aria-label={t.membersLabel} className="divide-y divide-line border-y border-line">
          {group.members.map((member) => {
            const name = personLabel(member.authorId, locale, account);
            return (
              <li
                key={member.authorId}
                className="flex flex-wrap items-center justify-between gap-2 py-2"
              >
                <p className="min-w-0 text-sm wrap-anywhere">
                  {name}
                  {member.admin && ` · ${t.adminTag}`}
                </p>
                <div className="flex flex-wrap gap-1">
                  {!member.admin ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      aria-label={format(t.grantAria, { name })}
                      onClick={() => onResult(setGroupAdmin(group.id, member.authorId, true), true)}
                    >
                      {t.grant}
                    </Button>
                  ) : (
                    platform && (
                      <Button
                        variant="text"
                        size="sm"
                        aria-label={format(t.revokeAria, { name })}
                        onClick={() => setAsk({ type: "revoke", member })}
                      >
                        {t.revoke}
                      </Button>
                    )
                  )}
                  {member.authorId !== reader && (!member.admin || platform) && (
                    <Button
                      variant="danger-text"
                      size="sm"
                      aria-label={format(t.removeAria, { name })}
                      onClick={() => setAsk({ type: "remove", member })}
                    >
                      {t.remove}
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-ink-muted">{t.noMembers}</p>
      )}
      {ask?.type === "edit" && (
        <GroupSettingsDialog
          group={group}
          admin={admin}
          onClose={close}
          onSaved={(_id, result) => complete(result)}
        />
      )}
      {ask?.type === "delete" && (
        <Dialog
          open
          role="alertdialog"
          onClose={close}
          title={t.deleteTitle}
          description={format(t.deleteBody, { name: group.name })}
          actions={
            <>
              <Button variant="secondary" onClick={close}>
                {t.cancel}
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  const result = deleteGroup(group.id);
                  close();
                  if (result.ok && onDeleted) onDeleted(result);
                  else onResult(result, true);
                }}
              >
                {t.deleteConfirm}
              </Button>
            </>
          }
        />
      )}
      {ask?.type === "remove" && (
        <ReasonDialog
          title={t.removeTitle}
          confirmLabel={t.remove}
          emptyMessage={reasonEmpty}
          busy={false}
          hint={format(t.removeHint, { name: personLabel(ask.member.authorId, locale, account) })}
          onClose={close}
          onConfirm={(reason) =>
            complete(removeGroupMember(group.id, ask.member.authorId, reason), true)
          }
        />
      )}
      {ask?.type === "revoke" && (
        <ReasonDialog
          title={t.revokeTitle}
          confirmLabel={t.revoke}
          emptyMessage={reasonEmpty}
          busy={false}
          hint={format(t.revokeHint, { name: personLabel(ask.member.authorId, locale, account) })}
          onClose={close}
          onConfirm={(reason) =>
            complete(setGroupAdmin(group.id, ask.member.authorId, false, reason), true)
          }
        />
      )}
    </section>
  );
}
