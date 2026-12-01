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
    <div className="grid gap-4">
      <div className="grid gap-1.5">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <p>
            {t.code} <code className="font-medium">{group.code}</code>
          </p>
          {!codeActive && (
            <span className="inline-flex h-5 items-center rounded-full border border-line px-2 text-xs text-ink-muted">
              {t.codeDisabledBadge}
            </span>
          )}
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
        <p className="text-xs text-ink-muted">
          {group.visibility === "unlisted" ? t.codeHintUnlisted : t.codeHint}
        </p>
      </div>

      {invitePath && (
        <div className="grid gap-1.5">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <p className="min-w-0 wrap-anywhere">
              {t.inviteLink} <code className="font-medium">{invitePath}</code>
            </p>
            {!linkActive && (
              <span className="inline-flex h-5 items-center rounded-full border border-line px-2 text-xs text-ink-muted">
                {t.linkDisabledBadge}
              </span>
            )}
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
          <p className="text-xs text-ink-muted">{t.linkHint}</p>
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
