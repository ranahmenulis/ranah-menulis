"use client";

import { BookOpen, LinkSimple, NotePencil } from "@phosphor-icons/react/dist/ssr";
import { useMemo, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { RadioChoice } from "@/components/ui/choice";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState, ErrorBanner, FeedItemSkeleton, RetryButton } from "@/components/ui/states";
import { useDocumentSummaryList } from "@/features/studio/hooks/use-document-list";
import type { DocumentStore } from "@/features/studio/storage/document-store";
import { studioStore } from "@/features/studio/storage/store";
import { buildWorks, sortWorks } from "@/features/studio/works";
import { format, useT } from "@/lib/i18n/provider";
import { useFormat } from "@/lib/i18n/use-format";
import { setLinkedWork } from "../board-actions";
import type { GroupResult } from "../group-actions";
import { memberOf, type LinkedWork, type WritingGroup } from "../group-model";

function LinkWorkDialog({
  groupId,
  current,
  today,
  store,
  onClose,
  onSaved,
}: {
  groupId: string;
  current?: LinkedWork;
  today: string;
  store: DocumentStore;
  onClose: () => void;
  onSaved: (result: GroupResult) => void;
}) {
  const t = useT().groups.stats;
  const { number } = useFormat();
  const list = useDocumentSummaryList(store);
  const works = useMemo(
    () => (list.status === "ready" ? sortWorks(buildWorks(list.docs, list.folders)) : []),
    [list.status, list.docs, list.folders],
  );
  const [selectedKey, setSelectedKey] = useState(current ? `${current.kind}:${current.id}` : "");
  const picked = works.find((w) => `${w.type}:${w.id}` === selectedKey);

  function confirm() {
    if (!picked) return;
    const next: LinkedWork = {
      kind: picked.type,
      id: picked.id,
      title: picked.title.trim() || t.untitled,
    };
    onSaved(setLinkedWork(groupId, next, today));
  }

  return (
    <Dialog
      open
      onClose={onClose}
      title={t.linkDialogTitle}
      description={t.linkDialogDesc}
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t.linkCancel}
          </Button>
          {list.status === "ready" && works.length > 0 && (
            <Button disabled={!picked} onClick={confirm}>
              {t.linkConfirm}
            </Button>
          )}
        </>
      }
    >
      {list.status === "loading" && (
        <div className="grid gap-2" aria-label={t.linkLoading}>
          <FeedItemSkeleton />
        </div>
      )}
      {list.status === "error" && (
        <ErrorBanner action={<RetryButton onClick={list.reload} />}>{t.linkLoadError}</ErrorBanner>
      )}
      {list.status === "ready" &&
        (works.length === 0 ? (
          <EmptyState
            action={
              <ButtonLink href="/studio" variant="secondary" onClick={onClose}>
                {t.linkOpenStudio}
              </ButtonLink>
            }
          >
            {t.linkNoWorks}
          </EmptyState>
        ) : (
          <div
            role="radiogroup"
            aria-label={t.linkedTitle}
            className="grid max-h-80 gap-3 overflow-y-auto pr-1"
          >
            {works.map((work) => {
              const key = `${work.type}:${work.id}`;
              const hint =
                work.type === "book"
                  ? format(t.linkWorkBookMeta, {
                      chapters: number(work.chapters),
                      words: number(work.words),
                    })
                  : format(t.linkWorkDocMeta, { words: number(work.words) });
              return (
                <RadioChoice
                  key={key}
                  name="linked-studio-work"
                  label={work.title.trim() || t.untitled}
                  hint={hint}
                  checked={selectedKey === key}
                  onChange={() => setSelectedKey(key)}
                />
              );
            })}
          </div>
        ))}
    </Dialog>
  );
}

/**
 * Shows and edits the single Studio document or book connected to this circle's leaderboard
 * (FB-2911-06). One work per circle; the same work may be linked to other circles independently.
 */
export function LinkedWorkCard({
  group,
  reader,
  today,
  store = studioStore,
  onResult,
}: {
  group: WritingGroup;
  reader: string;
  today: string;
  store?: DocumentStore;
  onResult: (result: GroupResult) => void;
}) {
  const t = useT().groups.stats;
  const me = memberOf(group, reader);
  const linked = me?.linkedWork;
  const [modal, setModal] = useState<"pick" | "unlink" | null>(null);

  return (
    <div data-tour="circle-link" className="mt-1 grid gap-2.5 border-t border-line pt-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium">{t.linkedTitle}</span>
        {!linked && (
          <Button variant="secondary" size="sm" onClick={() => setModal("pick")}>
            <LinkSimple size={15} aria-hidden />
            {t.linkButton}
          </Button>
        )}
      </div>

      {linked ? (
        <div className="grid gap-2 rounded-xl border border-line bg-subtle/40 p-3">
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-accent-subtle text-accent-ink">
              {linked.kind === "book" ? (
                <BookOpen size={16} aria-hidden />
              ) : (
                <NotePencil size={16} aria-hidden />
              )}
            </span>
            <div className="grid min-w-0 gap-0.5">
              <span className="truncate text-sm font-medium text-ink">
                {linked.title || t.untitled}
              </span>
              <span className="text-xs text-ink-muted">
                {linked.kind === "book" ? t.kindBook : t.kindDocument}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={() => setModal("pick")}>
              {t.changeButton}
            </Button>
            <Button variant="text" size="sm" onClick={() => setModal("unlink")}>
              {t.unlinkButton}
            </Button>
          </div>
        </div>
      ) : (
        <p className="text-xs text-ink-muted">{t.linkedEmpty}</p>
      )}

      <p className="text-xs text-ink-muted">{t.linkedHint}</p>

      {modal === "pick" && (
        <LinkWorkDialog
          groupId={group.id}
          current={linked}
          today={today}
          store={store}
          onClose={() => setModal(null)}
          onSaved={(result) => {
            setModal(null);
            onResult(result);
          }}
        />
      )}

      {modal === "unlink" && (
        <Dialog
          open
          role="alertdialog"
          onClose={() => setModal(null)}
          title={t.unlinkTitle}
          description={t.unlinkBody}
          actions={
            <>
              <Button variant="secondary" onClick={() => setModal(null)}>
                {t.linkCancel}
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  setModal(null);
                  onResult(setLinkedWork(group.id, null, today));
                }}
              >
                {t.unlinkConfirm}
              </Button>
            </>
          }
        />
      )}
    </div>
  );
}
