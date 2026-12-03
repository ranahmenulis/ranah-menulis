"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { format, useT } from "@/lib/i18n/provider";
import { SignInButton, SignUpButton } from "@/features/account/components/auth-buttons";
import { buildThreads, type Thread } from "../../comment-threads";
import { ME_ID } from "../../fixtures/authors";
import type { CommunityData } from "../../hooks/use-community";
import type { PostActions } from "../../hooks/use-post-actions";
import { authorOf } from "../../post-model";
import { isDeletedComment, mark } from "../../storage/post-store";
import type { Comment, Post, ReportReason } from "../../types";
import { CommentComposer } from "./comment-composer";
import { CommentItem, type CommentView } from "./comment-item";
import { fileReport } from "../../moderation/report-store";
import { ReportDialog } from "./report-dialog";

const FIRST_THREADS = 3;
const MORE_THREADS = 5;
const FIRST_REPLIES = 2;

type Props = {
  post: Post;
  data: CommunityData;
  guest: boolean;
  actions: PostActions;
};

/** Comments and replies of a post (COM-05, DESIGN.md 6.9). Dummy comments plus your own, locally. */
export function CommentsSection({ post, data, guest, actions }: Props) {
  const toast = useToast();
  const t = useT().post.comments;
  const tReport = useT().post.report;
  const threads = useMemo(() => buildThreads(data.comments, post.id), [data.comments, post.id]);
  const iAmPostAuthor = post.authorId === ME_ID;

  const [visibleThreads, setVisibleThreads] = useState(FIRST_THREADS);
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [reporting, setReporting] = useState<Comment | null>(null);
  const [deleting, setDeleting] = useState<Comment | null>(null);

  const viewOf = (c: Comment): CommentView =>
    data.marks[mark.hidden(c.id)]
      ? "hidden"
      : data.marks[mark.reported(c.id)]
        ? "reported"
        : "normal";

  async function flag(key: string, on: boolean, failure: string) {
    const ok = await data.toggle(key, !on);
    if (!ok) toast({ message: failure, tone: "error", key });
  }

  /**
   * Your own comment is really deleted for everyone (RM-26). Someone else's comment, which only
   * the post's author may remove, is still hidden from your own view alone: the database lets no
   * one delete another person's words.
   */
  async function confirmDelete(comment: Comment) {
    if (comment.authorId !== ME_ID) return flag(mark.deleted(comment.id), true, t.deleteFailed);
    const ok = await data.deleteComment(comment.id);
    if (!ok) toast({ message: t.deleteFailed, tone: "error", key: comment.id });
  }

  async function send(text: string, parentId: string | null) {
    const ok = await data.addComment({ postId: post.id, parentId, text });
    if (ok && parentId) {
      setReplyingToId(null);
      setExpanded((prev) => (prev.has(parentId) ? prev : new Set(prev).add(parentId)));
    }
    if (!ok) toast({ message: t.sendFailed, tone: "error", key: "comment" });
    return ok;
  }

  function startReply(to: Comment) {
    if (actions.requireAccount(t.askReply)) return;
    // Indented reply threads already indicate nesting, so replies do not auto-insert @username.
    setReplyingToId(to.id);
  }

  function submitReport(reason: ReportReason) {
    if (reporting) {
      fileReport("comment", reporting.id, ME_ID, reason);
      void flag(mark.reported(reporting.id), true, t.reportFailed);
    }
    setReporting(null);
    toast({ message: t.reportSent });
  }

  function item(thread: Thread, c: Comment, reply: boolean) {
    const view = viewOf(c);
    // A comment you hid is invisible to everyone else; only the post's author sees the quiet row.
    if (view === "hidden" && !iAmPostAuthor) return null;
    return (
      <CommentItem
        key={c.id}
        comment={c}
        now={data.now}
        reply={reply}
        byPostAuthor={c.authorId === post.authorId}
        mine={c.authorId === ME_ID}
        iAmPostAuthor={iAmPostAuthor && !guest}
        view={view}
        onReply={() => startReply(c)}
        onHide={() => void flag(mark.hidden(c.id), true, t.hideFailed)}
        onShowAgain={() =>
          void flag(
            view === "hidden" ? mark.hidden(c.id) : mark.reported(c.id),
            false,
            t.unsavedFailed,
          )
        }
        onReport={() => (actions.requireAccount(t.askReport) ? null : setReporting(c))}
        onDelete={() => setDeleting(c)}
      >
        {replyingToId === c.id && (
          <div className="mt-3">
            <CommentComposer
              label={format(t.replyTo, { name: authorOf(c.authorId).name })}
              placeholder={format(t.replyTo, { name: authorOf(c.authorId).name })}
              primary={false}
              autoFocus
              onSubmit={(text) => send(text, thread.root.id)}
              onCancel={() => setReplyingToId(null)}
            />
          </div>
        )}
      </CommentItem>
    );
  }

  const shown = threads.slice(0, visibleThreads);

  return (
    <section id="komentar" aria-label={t.label} className="mt-6 scroll-mt-24 pt-2">
      <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-ink">
        {t.label}
        <span className="text-sm font-normal text-ink-muted tabular-nums">
          {data.comments.filter((c) => c.postId === post.id && !isDeletedComment(c)).length}
        </span>
      </h2>

      {guest ? (
        <div className="grid justify-items-start gap-3 border-b border-line py-6">
          <p className="font-serif text-lg leading-[26px] font-semibold">{t.signInTitle}</p>
          <p className="text-sm text-ink-muted">{t.signInBody}</p>
          <div className="flex items-center gap-2">
            <SignInButton>{t.signIn}</SignInButton>
            <SignUpButton variant="text">{t.signUp}</SignUpButton>
          </div>
        </div>
      ) : (
        <div className="border-b border-line pb-6">
          <CommentComposer
            label={t.write}
            placeholder={format(t.placeholder, {
              name: authorOf(post.authorId).name.split(" ")[0],
            })}
            primary
            onSubmit={(text) => send(text, null)}
          />
        </div>
      )}

      {threads.length === 0 ? (
        <p className="border-b border-line py-6 text-sm text-ink-muted">{t.empty}</p>
      ) : (
        <div>
          {shown.map((thread) => {
            const open = expanded.has(thread.root.id);
            const replies = open ? thread.replies : thread.replies.slice(0, FIRST_REPLIES);
            const rest = thread.replies.length - replies.length;
            return (
              <div key={thread.root.id}>
                {item(thread, thread.root, false)}
                {replies.map((r) => item(thread, r, true))}
                {rest > 0 && (
                  <Button
                    variant="text"
                    onClick={() => setExpanded(new Set(expanded).add(thread.root.id))}
                    className="ml-6 h-12 w-[calc(100%-1.5rem)] rounded-none border-b border-line text-ink!"
                  >
                    {format(t.moreReplies, { count: String(rest) })}
                  </Button>
                )}
              </div>
            );
          })}
          {threads.length > visibleThreads && (
            <Button
              variant="text"
              onClick={() => setVisibleThreads((n) => n + MORE_THREADS)}
              className="h-12 w-full rounded-none border-b border-line text-ink!"
            >
              {t.moreComments}
            </Button>
          )}
        </div>
      )}

      <ReportDialog
        subject={
          reporting
            ? format(tReport.subjectComment, { name: authorOf(reporting.authorId).name })
            : null
        }
        onClose={() => setReporting(null)}
        onSubmit={submitReport}
      />
      <Dialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        title={t.deleteTitle}
        description={t.deleteBody}
        actions={
          <>
            <Button variant="text" onClick={() => setDeleting(null)}>
              {t.cancel}
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (deleting) void confirmDelete(deleting);
                setDeleting(null);
              }}
            >
              {t.deleteButton}
            </Button>
          </>
        }
      />
    </section>
  );
}
