"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, ButtonLink } from "@/components/ui/button";
import { cardClass } from "@/components/ui/card";
import { EmptyState, FeedItemSkeleton, Notice } from "@/components/ui/states";
import { BackShell } from "@/features/kelola/components/back-shell";
import { useLocale, useT } from "@/lib/i18n/provider";
import { useViewer } from "@/lib/viewer";
import {
  confirmJoinByToken,
  confirmJoinByTokenRemote,
  previewGroupByToken,
  previewGroupByTokenRemote,
} from "../group-invite-actions";
import { groupMessage } from "../group-messages";
import { GROUPS_HREF, groupHref, groupInviteHref, type GroupPreview } from "../group-model";
import { useGroupReader } from "../group-viewer";
import { GroupSeal, OfficialGroupBadge } from "./group-seal";

const hasRemoteSupabase = () =>
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);

export function GroupInviteLanding({ token }: { token: string }) {
  const dict = useT().groups;
  const t = dict.invitePage;
  const locale = useLocale();
  const router = useRouter();
  const reader = useGroupReader();
  const guest = useViewer() === "tamu";
  const [loading, setLoading] = useState(true);
  const [preview, setPreview] = useState<GroupPreview | null>(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError("");
      const local = previewGroupByToken(token);
      if (local.ok) {
        if (!active) return;
        setPreview(local.group);
        setLoading(false);
        return;
      }
      if (hasRemoteSupabase()) {
        const remote = await previewGroupByTokenRemote(token);
        if (!active) return;
        if (remote.ok) setPreview(remote.group);
        else setError(groupMessage(remote.code, dict.messages, locale));
        setLoading(false);
        return;
      }
      if (!active) return;
      setError(groupMessage(local.code, dict.messages, locale));
      setLoading(false);
    }
    void load();
    return () => {
      active = false;
    };
  }, [token, dict.messages, locale]);

  async function handleJoin() {
    if (busy || !preview) return;
    setBusy(true);
    setError("");
    const local = confirmJoinByToken(token);
    const result =
      !local.ok && local.code === "inviteUnavailable" && hasRemoteSupabase()
        ? await confirmJoinByTokenRemote(token)
        : local;
    setBusy(false);
    if (result.ok && result.id) {
      router.push(groupHref(result.id));
      return;
    }
    if (result.ok) {
      setStatus(groupMessage(result.code, dict.messages, locale));
      setPreview((prev) => (prev ? { ...prev, requestPending: true } : prev));
      return;
    }
    setError(groupMessage(result.code, dict.messages, locale));
  }

  const visibilityLabel =
    preview?.visibility === "publik"
      ? dict.hero.publicGroup
      : preview?.visibility === "unlisted"
        ? dict.hero.unlistedGroup
        : dict.hero.privateGroup;

  return (
    <BackShell back={{ href: GROUPS_HREF, label: t.backToCircles }}>
      {loading ? (
        <FeedItemSkeleton />
      ) : !preview ? (
        <EmptyState
          action={
            <ButtonLink href={GROUPS_HREF} variant="secondary">
              {t.backToCircles}
            </ButtonLink>
          }
        >
          {error || dict.messages.inviteUnavailable}
        </EmptyState>
      ) : (
        <article className={`${cardClass} mx-auto grid w-full max-w-xl gap-5`}>
          <p className="text-xs font-medium tracking-wide text-ink-muted">{t.eyebrow}</p>
          <div className="flex items-start gap-4">
            <GroupSeal
              group={{ id: preview.id, name: preview.name, members: [], logoUrl: preview.logoUrl }}
            />
            <div className="grid min-w-0 gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {preview.official && <OfficialGroupBadge label={dict.hero.official} />}
                <span className="inline-flex h-6 items-center rounded-full bg-accent-subtle px-2.5 text-xs font-medium text-accent-ink">
                  {visibilityLabel}
                </span>
                <span className="inline-flex h-6 items-center rounded-full border border-line px-2.5 text-xs font-medium text-ink-soft">
                  {dict.hero.kinds[preview.kind]}
                </span>
              </div>
              <h1 className="heading-lg wrap-anywhere">{preview.name}</h1>
              {preview.description && (
                <p className="text-sm wrap-anywhere text-ink-soft">{preview.description}</p>
              )}
            </div>
          </div>

          {status && <Notice>{status}</Notice>}
          {error && (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          )}

          {!reader || guest ? (
            <div className="grid gap-3">
              <Notice>{t.guestHint}</Notice>
              <div className="flex flex-wrap gap-2">
                <ButtonLink href={`/masuk?lanjut=${encodeURIComponent(groupInviteHref(token))}`}>
                  {t.signInToJoin}
                </ButtonLink>
              </div>
            </div>
          ) : preview.alreadyMember ? (
            <div className="grid gap-3">
              <Notice>{t.alreadyMember}</Notice>
              <div className="flex flex-wrap gap-2">
                <ButtonLink href={groupHref(preview.id)}>{t.openCircle}</ButtonLink>
              </div>
            </div>
          ) : preview.requestPending ? (
            <Notice>{t.pending}</Notice>
          ) : (
            <div className="grid gap-3">
              <p className="text-sm text-ink-muted">
                {preview.visibility === "privat" ? t.privateHint : t.unlistedHint}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button loading={busy} onClick={() => void handleJoin()}>
                  {preview.visibility === "privat" ? t.requestJoin : t.join}
                </Button>
                <ButtonLink href={GROUPS_HREF} variant="secondary">
                  {t.backToCircles}
                </ButtonLink>
              </div>
            </div>
          )}
        </article>
      )}
    </BackShell>
  );
}
