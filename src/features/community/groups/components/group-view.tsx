"use client";

import { UsersThree } from "@phosphor-icons/react/dist/ssr";
import { useRouter } from "next/navigation";
import { Section } from "@/components/ui/section-card";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState, FeedItemSkeleton, Notice } from "@/components/ui/states";
import { useOptionalToast } from "@/components/ui/toast";
import { SignInButton } from "@/features/account/components/auth-buttons";
import { useAccount } from "@/features/account/account-store";
import { useHydrated } from "@/features/account/hooks/use-hydrated";
import { authorOf } from "../../post-model";
import { GroupManagement } from "@/features/kelola/admin/groups/group-management";
import { useActionStatus } from "@/features/kelola/admin/use-action-status";
import { BackShell } from "@/features/kelola/components/back-shell";
import { useEffectiveRoles } from "@/features/kelola/use-effective-roles";
import type { DocumentStore } from "@/features/studio/storage/document-store";
import { isPlatformAdmin } from "@/lib/roles";
import { useLocale, useT } from "@/lib/i18n/provider";
import { useViewer } from "@/lib/viewer";
import { joinGroup, removeGroupMember, type GroupResult } from "../group-actions";
import { requestToJoinGroup } from "../group-invite-actions";
import { groupMessage } from "../group-messages";
import {
  ADMIN_GROUPS_HREF,
  GROUPS_HREF,
  canManageGroup,
  isDiscoverableVisibility,
  memberOf,
  type WritingGroup,
} from "../group-model";
import { writingGroups } from "../group-store";
import { useGroupReader } from "../group-viewer";
import { CircleBoard } from "./circle-board";
import { CircleStats } from "./circle-stats";
import { GroupHero } from "./group-seal";
import { GroupProgressSection } from "./group-progress";

type OnResult = (result: GroupResult, focus?: boolean) => void;

export function GroupLoading() {
  return <FeedItemSkeleton />;
}

function JoinGateNotice({
  group,
  reader,
  pending,
}: {
  group: WritingGroup;
  reader: string | null;
  pending: boolean;
}) {
  const t = useT().groups.view;
  if (!reader) return <Notice>{t.needAccount}</Notice>;
  if (pending) return <Notice>{t.joinPendingBody}</Notice>;
  if (group.visibility === "privat") return <Notice>{t.joinPrivateBody}</Notice>;
  return <Notice>{t.joinBody}</Notice>;
}

function LeaveGroup({ id, reader, onResult }: { id: string; reader: string; onResult: OnResult }) {
  const t = useT().groups.view;
  const [leaving, setLeaving] = useState(false);
  return (
    <div>
      <Button variant="text" onClick={() => setLeaving(true)}>
        {t.leave}
      </Button>
      {leaving && (
        <Dialog
          open
          role="alertdialog"
          onClose={() => setLeaving(false)}
          title={t.leaveTitle}
          description={t.leaveBody}
          actions={
            <>
              <Button variant="secondary" onClick={() => setLeaving(false)}>
                {t.cancel}
              </Button>
              <Button
                onClick={() => {
                  setLeaving(false);
                  onResult(removeGroupMember(id, reader), true);
                }}
              >
                {t.leaveConfirm}
              </Button>
            </>
          }
        />
      )}
    </div>
  );
}

function MemberList({ group }: { group: WritingGroup }) {
  const t = useT().groups.view;
  const account = useAccount();
  return (
    <Section id="group-members" title={t.membersTitle} icon={UsersThree} className="gap-3">
      <ul aria-label={t.membersLabel} className="divide-y divide-line">
        {group.members.map((member) => {
          const author = authorOf(member.authorId, account);
          return (
            <li
              key={member.authorId}
              className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5 text-sm wrap-anywhere"
            >
              <span className="min-w-0">{`${author.name} · @${author.handle}`}</span>
              {member.admin && (
                <span className="inline-flex h-6 items-center rounded-full bg-accent-subtle px-2.5 text-xs font-medium text-accent-ink">
                  {t.adminTag}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

function GroupDetail({
  group,
  reader,
  admin,
  platform,
  documents,
  onResult,
  onDeleted,
}: {
  group: WritingGroup;
  reader: string | null;
  admin: boolean;
  platform: boolean;
  documents: DocumentStore | undefined;
  onResult: OnResult;
  onDeleted: (result: GroupResult) => void;
}) {
  const t = useT().groups.view;
  const guest = useViewer() === "tamu";
  const member = memberOf(group, reader);
  const pending = Boolean(
    reader && !member && (group.requests ?? []).some((request) => request.authorId === reader),
  );
  const manager = canManageGroup(group, reader, platform);
  const membership = admin
    ? undefined
    : member && reader
      ? "member"
      : pending
        ? "pending"
        : "guest";
  const joinAction =
    membership === "guest" ? (
      reader ? (
        group.visibility === "privat" ? (
          <Button onClick={() => onResult(requestToJoinGroup(group.id), true)}>
            {t.requestJoin}
          </Button>
        ) : (
          <Button onClick={() => onResult(joinGroup(group.id, { type: "public" }), true)}>
            {t.join}
          </Button>
        )
      ) : guest ? (
        <SignInButton>{t.signIn}</SignInButton>
      ) : undefined
    ) : membership === "pending" ? (
      <Button variant="secondary" disabled>
        {t.pendingButton}
      </Button>
    ) : undefined;

  return (
    <>
      <GroupHero group={group} membership={membership} action={joinAction} />
      {admin && reader && (
        <GroupManagement
          group={group}
          reader={reader}
          platform={platform}
          admin
          onResult={onResult}
          onDeleted={onDeleted}
        />
      )}
      {!admin &&
        (member && reader ? (
          // From lg the left column carries the board, progress and members, so both columns end
          // together instead of leaving a hole under the progress card. On phones the two columns
          // melt into one list (`contents`) and `order` keeps the old reading order: the ring and
          // the leaderboard switch come before the member list.
          <div className="grid items-start gap-5 md:gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="contents lg:grid lg:min-w-0 lg:gap-6">
              <div className="order-1 empty:hidden lg:order-none">
                <CircleBoard group={group} reader={reader} />
              </div>
              <div className="order-2 empty:hidden lg:order-none">
                <GroupProgressSection
                  group={group}
                  reader={reader}
                  store={documents}
                  onResult={onResult}
                />
              </div>
              <div className="order-4 empty:hidden lg:order-none">
                <MemberList group={group} />
              </div>
            </div>
            <div className="contents lg:grid lg:min-w-0 lg:gap-6">
              <div className="order-3 empty:hidden lg:order-none">
                <CircleStats group={group} reader={reader} store={documents} onResult={onResult} />
              </div>
              {manager && (
                <div className="order-5 lg:order-none">
                  <GroupManagement
                    group={group}
                    reader={reader}
                    platform={platform}
                    admin={false}
                    onResult={onResult}
                    onDeleted={onDeleted}
                  />
                </div>
              )}
              <div className="order-6 lg:order-none">
                <LeaveGroup id={group.id} reader={reader} onResult={onResult} />
              </div>
            </div>
          </div>
        ) : (
          <JoinGateNotice group={group} reader={reader} pending={pending} />
        ))}
    </>
  );
}

export function GroupView({
  id,
  admin = false,
  documents,
}: {
  id: string;
  admin?: boolean;
  documents?: DocumentStore;
}) {
  const t = useT().groups;
  const dict = t;
  const locale = useLocale();
  const router = useRouter();
  const toast = useOptionalToast();
  const groups = writingGroups.use();
  const reader = useGroupReader();
  const ready = useHydrated();
  const platform = isPlatformAdmin(useEffectiveRoles());
  const { message, statusRef, show } = useActionStatus();
  const [failed, setFailed] = useState(false);
  const group = groups.find((item) => item.id === id);
  const allowed =
    group &&
    (admin
      ? platform
      : Boolean(memberOf(group, reader)) || isDiscoverableVisibility(group.visibility));

  function report(result: GroupResult, focus = false) {
    setFailed(!result.ok);
    show(groupMessage(result.code, dict.messages, locale), focus);
  }

  function handleDeleted(result: GroupResult) {
    toast?.({ message: groupMessage(result.code, dict.messages, locale) });
    router.push(admin ? ADMIN_GROUPS_HREF : GROUPS_HREF);
  }

  return (
    <BackShell
      full
      back={
        admin
          ? { href: ADMIN_GROUPS_HREF, label: t.view.allGroups }
          : { href: GROUPS_HREF, label: t.list.title }
      }
    >
      <p
        ref={statusRef}
        role="status"
        tabIndex={-1}
        className={`text-sm outline-none empty:sr-only ${failed ? "text-danger" : ""}`}
      >
        {message}
      </p>
      {!ready ? (
        <GroupLoading />
      ) : !allowed ? (
        <EmptyState>{admin && !platform ? t.view.adminOnlyPage : t.view.notAvailable}</EmptyState>
      ) : (
        <GroupDetail
          group={group}
          reader={reader}
          admin={admin}
          platform={platform}
          documents={documents}
          onResult={report}
          onDeleted={handleDeleted}
        />
      )}
    </BackShell>
  );
}
