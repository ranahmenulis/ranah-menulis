"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, describedBy } from "@/components/ui/field";
import { Notice } from "@/components/ui/states";
import { useLocale, useT } from "@/lib/i18n/provider";
import type { GroupResult } from "../group-actions";
import {
  confirmJoinByCode,
  confirmJoinByCodeRemote,
  previewGroupByCode,
  previewGroupByCodeRemote,
} from "../group-invite-actions";
import { groupMessage } from "../group-messages";
import type { GroupPreview } from "../group-model";
import { GroupSeal, OfficialGroupBadge } from "./group-seal";

const hasRemoteSupabase = () =>
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);

function PreviewCard({ preview }: { preview: GroupPreview }) {
  const dict = useT().groups;
  const visibilityLabel =
    preview.visibility === "publik"
      ? dict.hero.publicGroup
      : preview.visibility === "unlisted"
        ? dict.hero.unlistedGroup
        : dict.hero.privateGroup;
  return (
    <div className="grid gap-3 rounded-2xl border border-line bg-subtle/50 p-4">
      <div className="flex items-start gap-3">
        <GroupSeal
          group={{ id: preview.id, name: preview.name, members: [], logoUrl: preview.logoUrl }}
        />
        <div className="grid min-w-0 gap-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {preview.official && <OfficialGroupBadge label={dict.hero.official} />}
            <span className="inline-flex h-5 items-center rounded-full bg-accent-subtle px-2 text-xs font-medium text-accent-ink">
              {visibilityLabel}
            </span>
          </div>
          <p className="font-semibold wrap-anywhere">{preview.name}</p>
          {preview.description && (
            <p className="text-sm wrap-anywhere text-ink-soft">{preview.description}</p>
          )}
        </div>
      </div>
      {preview.alreadyMember ? (
        <Notice>{dict.dialogs.previewAlreadyMember}</Notice>
      ) : preview.requestPending ? (
        <Notice>{dict.dialogs.previewPending}</Notice>
      ) : (
        <p className="text-xs text-ink-muted">
          {preview.visibility === "privat"
            ? dict.dialogs.previewHintPrivate
            : dict.dialogs.previewHintUnlisted}
        </p>
      )}
    </div>
  );
}

export function JoinCodeDialog({
  onJoined,
  onClose,
}: {
  onJoined: (id: string) => void;
  onClose: () => void;
}) {
  const dict = useT().groups;
  const t = dict.dialogs;
  const locale = useLocale();
  const [code, setCode] = useState("");
  const [preview, setPreview] = useState<GroupPreview | null>(null);
  const [error, setError] = useState("");
  const [sent, setSent] = useState("");
  const [busy, setBusy] = useState(false);
  const formId = useId();
  const codeId = `${formId}-code`;
  const field = useRef<HTMLInputElement>(null);

  function applyJoinResult(result: GroupResult & { id?: string }) {
    if (result.ok && result.id) onJoined(result.id);
    else if (result.ok) setSent(groupMessage(result.code, dict.messages, locale));
    else setError(groupMessage(result.code, dict.messages, locale));
  }

  async function submitCode(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setError("");
    const local = previewGroupByCode(code);
    if (local.ok) {
      setPreview(local.group);
      return;
    }
    if (local.code === "invalidCode" && hasRemoteSupabase()) {
      setBusy(true);
      const remote = await previewGroupByCodeRemote(code);
      setBusy(false);
      if (remote.ok) {
        setPreview(remote.group);
        return;
      }
      setError(groupMessage(remote.code, dict.messages, locale));
      field.current?.focus();
      return;
    }
    setError(groupMessage(local.code, dict.messages, locale));
    field.current?.focus();
  }

  async function confirmJoin() {
    if (busy || !preview) return;
    if (preview.alreadyMember) {
      onJoined(preview.id);
      return;
    }
    setError("");
    const local = confirmJoinByCode(code);
    if (!local.ok && local.code === "invalidCode" && hasRemoteSupabase()) {
      setBusy(true);
      const remote = await confirmJoinByCodeRemote(code);
      setBusy(false);
      applyJoinResult(remote);
      return;
    }
    applyJoinResult(local);
  }

  return (
    <Dialog
      open
      onClose={busy ? () => {} : onClose}
      dismissible={!busy}
      title={t.codeTitle}
      description={preview ? undefined : t.codeBody}
      actions={
        <>
          {preview && !sent ? (
            <Button
              variant="secondary"
              disabled={busy}
              onClick={() => {
                setPreview(null);
                setError("");
              }}
            >
              {t.codeBack}
            </Button>
          ) : (
            <Button variant="secondary" disabled={busy} onClick={onClose}>
              {t.cancel}
            </Button>
          )}
          {!sent && !preview && (
            <Button type="submit" form={formId} loading={busy}>
              {t.checkCode}
            </Button>
          )}
          {!sent && preview && !preview.requestPending && (
            <Button loading={busy} onClick={() => void confirmJoin()}>
              {preview.alreadyMember
                ? t.openCircle
                : preview.visibility === "privat"
                  ? t.requestJoin
                  : t.join}
            </Button>
          )}
        </>
      }
    >
      {sent && <Notice>{sent}</Notice>}
      {!sent && preview && (
        <div className="grid gap-3">
          <PreviewCard preview={preview} />
          {error && (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          )}
        </div>
      )}
      <form
        id={formId}
        onSubmit={(e) => void submitCode(e)}
        noValidate
        hidden={Boolean(sent || preview)}
      >
        <Field id={codeId} label={t.codeLabel} error={error || undefined}>
          <Input
            id={codeId}
            ref={field}
            value={code}
            disabled={busy}
            onChange={(event) => {
              setCode(event.target.value);
              setError("");
            }}
            autoComplete="off"
            spellCheck={false}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy(codeId, { error })}
          />
        </Field>
      </form>
    </Dialog>
  );
}
