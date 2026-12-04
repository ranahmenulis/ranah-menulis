"use client";

import { Info } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { useState, type Dispatch } from "react";
import { Button } from "@/components/ui/button";
import { iconButtonClass } from "@/components/ui/icon-button";
import { ErrorBanner } from "@/components/ui/states";
import { useAccount } from "@/features/account/account-store";
import { ownAuthor } from "@/features/account/own-identity";
import { NEW_POST_HREF } from "@/features/app-shell/nav";
import { cn } from "@/lib/cn";
import { format, useLocale, useT } from "@/lib/i18n/provider";
import { useFormat } from "@/lib/i18n/use-format";
import {
  canSaveDraft,
  publicBlocks,
  type ComposeAction,
  type ComposeState,
} from "../../compose-state";
import { charsOf, MAX_POST_CHARS } from "../../post-model";
import type { StoredPost } from "../../storage/post-store";
import { AuthorAvatar } from "../author-avatar";
import { CoverImageField } from "./cover-image-field";
import { DirectEditor } from "./direct-editor";

type Props = {
  state: ComposeState;
  dispatch: Dispatch<ComposeAction>;
  drafts: StoredPost[];
  failed: "publish" | "draft" | null;
  busy: boolean;
  onPublish: () => void;
  onSaveDraft: () => void;
};

function PublishFailed({ failed, onPublish }: Pick<Props, "failed" | "onPublish">) {
  const t = useT().compose.form;
  if (failed !== "publish") return null;
  return (
    <div className="mt-4">
      <ErrorBanner
        action={
          <Button variant="secondary" size="sm" className="-my-1" onClick={onPublish}>
            {t.publishAgain}
          </Button>
        }
      >
        {t.publishFailed}
      </ErrorBanner>
    </div>
  );
}

function DraftLinks({ drafts }: { drafts: StoredPost[] }) {
  const t = useT().compose.form;
  if (drafts.length === 0) return null;
  return (
    <p className="mt-3 text-sm text-ink-muted">
      {t.draftLinks}{" "}
      {drafts.slice(0, 3).map((d, i) => (
        <span key={d.id}>
          {i > 0 && ", "}
          <Link href={`${NEW_POST_HREF}/${d.id}`} className="text-ink underline underline-offset-3">
            {d.title || t.untitled}
          </Link>
        </span>
      ))}
    </p>
  );
}

function PhoneFooter(p: { draftDisabled: boolean; onSaveDraft: () => void }) {
  const t = useT().compose.form;
  return (
    <div className="z-30 flex min-h-14 shrink-0 items-center justify-end gap-3 border-t border-line bg-surface px-4 pb-[env(safe-area-inset-bottom)] md:hidden">
      <Button
        variant="text"
        disabled={p.draftDisabled}
        onClick={p.onSaveDraft}
        className="text-ink!"
      >
        {t.saveDraftShort}
      </Button>
    </div>
  );
}

/**
 * Lightweight single-column composer (Substack Notes / Threads style, FB-0112-02):
 * author row, plain body (no title field, no 500-word cap), inline image picker & clickable info tip.
 */
export function ComposeForm(props: Props) {
  const { state, dispatch } = props;
  const dict = useT().compose;
  const locale = useLocale();
  const { number } = useFormat();
  const author = ownAuthor(useAccount());
  const [showHint, setShowHint] = useState(false);
  const chars = charsOf(publicBlocks(state));
  const over = chars > MAX_POST_CHARS;
  const by = chars - MAX_POST_CHARS;

  const isEdit = state.editingPublished !== null;

  return (
    <>
      <main className="px-4 pt-5 pb-10 max-md:min-h-0 max-md:flex-1 max-md:overflow-y-auto max-md:overscroll-y-contain md:px-6 md:pt-8 md:pb-16">
        <div className="mx-auto max-w-164">
          {!state.draftId && <DraftLinks drafts={props.drafts} />}
          {isEdit && <p className="mt-2 text-xs text-ink-muted">{dict.direct.editWindowHint}</p>}
          <PublishFailed failed={props.failed} onPublish={props.onPublish} />

          <div className="mt-4 grid gap-5">
            <div className="flex items-center gap-2.5">
              <AuthorAvatar author={author} size={32} />
              <div className="min-w-0 leading-tight">
                <p className="truncate text-sm font-medium text-ink">{author.name}</p>
                <p className="truncate text-xs text-ink-muted">@{author.handle}</p>
              </div>
            </div>

            <DirectEditor
              key={`${state.draftId ?? "new"}-${locale}`}
              initialBlocks={state.directBlocks}
              onBlocksChange={(next) => dispatch({ type: "direct", blocks: next })}
            />

            {/* One quiet row of tools: image picker, format info button, and character counter. */}
            <div className="grid gap-2">
              <div className="flex flex-wrap items-center gap-1 text-ink-muted">
                <CoverImageField image={state.image} dispatch={dispatch} />
                <button
                  type="button"
                  aria-label={dict.direct.hintLabel}
                  aria-expanded={showHint}
                  aria-controls="compose-format-hint"
                  title={dict.direct.hintLabel}
                  onClick={() => setShowHint((open) => !open)}
                  className={cn(
                    iconButtonClass,
                    "size-9! text-ink-muted hover:text-ink",
                    showHint && "bg-accent-subtle text-accent-ink",
                  )}
                >
                  <Info size={22} aria-hidden />
                </button>
                <span
                  role="status"
                  className={cn(
                    "ml-auto text-xs tabular-nums",
                    over ? "font-medium text-danger" : "text-ink-muted",
                  )}
                >
                  {format(dict.direct.charCount, {
                    count: number(chars),
                    max: number(MAX_POST_CHARS),
                  })}
                </span>
              </div>
              {over && (
                <p role="alert" className="text-xs leading-5 text-danger">
                  {format(dict.direct.charOver, {
                    by: number(by),
                    max: number(MAX_POST_CHARS),
                  })}
                </p>
              )}
              {showHint && (
                <p
                  id="compose-format-hint"
                  role="note"
                  className="rounded-xl border border-line bg-subtle/60 px-3.5 py-2.5 text-xs leading-5 text-ink-soft"
                >
                  {dict.direct.hint}
                </p>
              )}
            </div>
          </div>
        </div>
      </main>

      {!isEdit && (
        <PhoneFooter
          draftDisabled={!canSaveDraft(state) || props.busy}
          onSaveDraft={props.onSaveDraft}
        />
      )}
    </>
  );
}
