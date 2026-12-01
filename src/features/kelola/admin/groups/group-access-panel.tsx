"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useOptionalToast } from "@/components/ui/toast";
import { useT } from "@/lib/i18n/provider";
import { rotateGroupCode, type GroupResult } from "@/features/community/groups/group-actions";
import {
  rotateInviteToken,
  setGroupCodeEnabled,
  setInviteLinkEnabled,
} from "@/features/community/groups/group-invite-actions";
import { groupInviteHref, type WritingGroup } from "@/features/community/groups/group-model";

export function GroupAccessPanel({
  group,
  platform,
  onResult,
}: {
  group: WritingGroup;
  platform: boolean;
  onResult: (result: GroupResult, focus?: boolean) => void;
}) {
  const t = useT().groups.manage;
  const toast = useOptionalToast();
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [confirm, setConfirm] = useState<"code" | "link" | null>(null);

  const canControlAccess = group.visibility === "unlisted" ? platform : true;
  const codeActive = group.codeEnabled !== false;
  const linkActive = group.inviteLinkEnabled !== false;
  const invitePath = group.inviteToken ? groupInviteHref(group.inviteToken) : "";

  async function copyCode() {
    try {
      await navigator.clipboard?.writeText(group.code);
      setCopiedCode(true);
      toast?.({ message: t.codeCopied });
      window.setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // Clipboard unavailable in restricted browser context; user can still select code text.
    }
  }

  async function copyLink() {
    if (!invitePath) return;
    const fullUrl =
      typeof window !== "undefined" ? `${window.location.origin}${invitePath}` : invitePath;
    try {
      await navigator.clipboard?.writeText(fullUrl);
      setCopiedLink(true);
      toast?.({ message: t.linkCopied });
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Clipboard unavailable in restricted browser context.
    }
  }

  return (
    <div className="grid gap-3">
      <div className="grid gap-2.5 rounded-xl border border-line bg-subtle/40 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-ink-muted">{t.code}</span>
          {!codeActive && (
            <span className="inline-flex h-5 items-center rounded-full border border-line px-2 text-xs text-ink-muted">
              {t.codeDisabledBadge}
            </span>
          )}
        </div>
        <code className="block truncate rounded-lg bg-surface px-3 py-2 text-sm font-semibold tracking-wider text-ink select-all">
          {group.code}
        </code>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => void copyCode()}>
            {copiedCode ? t.codeCopied : t.copyCode}
          </Button>
          {canControlAccess && (
            <>
              <Button variant="text" size="sm" onClick={() => setConfirm("code")}>
                {t.rotate}
              </Button>
              <Button
                variant="text"
                size="sm"
                onClick={() => onResult(setGroupCodeEnabled(group.id, !codeActive), true)}
              >
                {codeActive ? t.codeDisable : t.codeEnable}
              </Button>
            </>
          )}
        </div>
        <p className="text-xs leading-relaxed text-ink-muted">
          {group.visibility === "unlisted" ? t.codeHintUnlisted : t.codeHint}
        </p>
      </div>

      {invitePath && (
        <div className="grid gap-2.5 rounded-xl border border-line bg-subtle/40 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-ink-muted">{t.inviteLink}</span>
            {!linkActive && (
              <span className="inline-flex h-5 items-center rounded-full border border-line px-2 text-xs text-ink-muted">
                {t.linkDisabledBadge}
              </span>
            )}
          </div>
          <code className="block truncate rounded-lg bg-surface px-3 py-2 text-xs font-medium text-ink-soft select-all">
            {invitePath}
          </code>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="sm" onClick={() => void copyLink()}>
              {copiedLink ? t.linkCopied : t.copyLink}
            </Button>
            {canControlAccess && (
              <>
                <Button variant="text" size="sm" onClick={() => setConfirm("link")}>
                  {t.rotateLink}
                </Button>
                <Button
                  variant="text"
                  size="sm"
                  onClick={() => onResult(setInviteLinkEnabled(group.id, !linkActive), true)}
                >
                  {linkActive ? t.revokeLink : t.enableLink}
                </Button>
              </>
            )}
          </div>
          <p className="text-xs leading-relaxed text-ink-muted">{t.linkHint}</p>
        </div>
      )}

      {confirm === "code" && (
        <Dialog
          open
          onClose={() => setConfirm(null)}
          title={t.rotateTitle}
          description={t.rotateBody}
          actions={
            <>
              <Button variant="secondary" onClick={() => setConfirm(null)}>
                {t.cancel}
              </Button>
              <Button
                onClick={() => {
                  setConfirm(null);
                  onResult(rotateGroupCode(group.id), true);
                }}
              >
                {t.rotate}
              </Button>
            </>
          }
        />
      )}
      {confirm === "link" && (
        <Dialog
          open
          onClose={() => setConfirm(null)}
          title={t.rotateLinkTitle}
          description={t.rotateLinkBody}
          actions={
            <>
              <Button variant="secondary" onClick={() => setConfirm(null)}>
                {t.cancel}
              </Button>
              <Button
                onClick={() => {
                  setConfirm(null);
                  onResult(rotateInviteToken(group.id), true);
                }}
              >
                {t.rotateLink}
              </Button>
            </>
          }
        />
      )}
    </div>
  );
}
