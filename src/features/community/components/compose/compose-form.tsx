"use client";

import Link from "next/link";
import type { Dispatch } from "react";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/ui/states";
import { useAccount } from "@/features/account/account-store";
import { ownAuthor } from "@/features/account/own-identity";
import { NEW_POST_HREF } from "@/features/app-shell/nav";
import { useLocale, useT } from "@/lib/i18n/provider";
import {
  canSaveDraft,
  missingHint,
  publicBlocks,
  type ComposeAction,
  type ComposeState,
} from "../../compose-state";
import { wordsOf } from "../../post-model";
import type { StoredPost } from "../../storage/post-store";
import { AuthorAvatar } from "../author-avatar";
import { CoverImageField } from "./cover-image-field";
import { DirectEditor } from "./direct-editor";
import { WordCounter } from "./word-counter";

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

function PhoneFooter(p: { words: number; draftDisabled: boolean; onSaveDraft: () => void }) {
  const t = useT().compose.form;
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 flex h-14 items-center gap-3 border-t border-line bg-surface px-4 pb-[env(safe-area-inset-bottom)] md:hidden">
      <WordCounter words={p.words} compact className="min-w-0 flex-1" />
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
 * Lightweight single-column composer (Substack Notes / Threads style, client Wafiy 30 Nov 2026):
 * author row, title + body, inline image picker & word counter, and a quiet public notice. No preview panel.
 */
export function ComposeForm(props: Props) {
  const { state, dispatch } = props;
  const dict = useT().compose;
  const t = dict.form;
  const s = dict.settings;
  const locale = useLocale();
  const author = ownAuthor(useAccount());
  const blocks = publicBlocks(state);
  const words = wordsOf(blocks);
  const hint = missingHint(state, t, locale);

  return (
    <>
      <main className="px-4 pt-5 pb-28 md:px-6 md:pt-8 md:pb-16">
        <div className="mx-auto max-w-164">
          {!state.draftId && <DraftLinks drafts={props.drafts} />}
          <PublishFailed failed={props.failed} onPublish={props.onPublish} />

          <div className="mt-4 grid gap-5 rounded-2xl border border-line bg-surface p-5 shadow-card transition-[border-color,box-shadow] duration-200 focus-within:border-accent/50 md:p-7">
            <div className="flex items-center gap-2.5">
              <AuthorAvatar author={author} size={32} />
              <div className="min-w-0 leading-tight">
                <p className="truncate text-sm font-medium text-ink">{author.name}</p>
                <p className="truncate text-xs text-ink-muted">@{author.handle}</p>
              </div>
            </div>

            <DirectEditor
              key={`${state.draftId ?? "new"}-${locale}`}
              title={state.title}
              initialBlocks={state.directBlocks}
              onTitleChange={(value) => dispatch({ type: "title", value })}
              onBlocksChange={(next) => dispatch({ type: "direct", blocks: next })}
            />

            <div className="grid gap-3 border-t border-line pt-4">
              <CoverImageField image={state.image} dispatch={dispatch} />
              <WordCounter words={words} className="max-md:hidden" />
            </div>
          </div>

          <div className="mt-4 grid gap-1.5 px-1 text-xs text-ink-muted">
            <p>
              {state.image ? s.noticeImage : s.noticeText} {s.noticeTail}
            </p>
            {hint && <p>{hint}</p>}
          </div>
        </div>
      </main>

      <PhoneFooter
        words={words}
        draftDisabled={!canSaveDraft(state) || props.busy}
        onSaveDraft={props.onSaveDraft}
      />
    </>
  );
}
