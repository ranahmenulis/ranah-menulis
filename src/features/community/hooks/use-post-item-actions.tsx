"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { useT } from "@/lib/i18n/provider";
import { ME_ID } from "../fixtures/authors";
import { fileReport } from "../moderation/report-store";
import { ReportDialog } from "../components/post/report-dialog";
import type { Post } from "../types";
import type { CommunityData } from "./use-community";
import type { PostActions } from "./use-post-actions";

export type PostItemActions = {
  share: (post: Post) => void;
  copyLink: (post: Post) => void;
  report: (post: Post) => void;
  askDelete: (post: Post) => void;
  /** Mount once in the screen: the report form and the delete confirmation. */
  dialogs: ReactNode;
};

const postUrl = (id: string) => `${window.location.origin}/postingan/${id}`;

/**
 * Share, copy link, report, and delete for posts shown as cards in a list (FB-0212-03), the same
 * actions the post page has in its action bar. The two dialogs are mounted once by the list.
 */
export function usePostItemActions(data: CommunityData, actions: PostActions): PostItemActions {
  const t = useT().post;
  const toast = useToast();
  const [reporting, setReporting] = useState<Post | null>(null);
  const [deleting, setDeleting] = useState<Post | null>(null);
  const [busy, setBusy] = useState(false);

  async function copyLink(post: Post) {
    try {
      await navigator.clipboard.writeText(postUrl(post.id));
      toast({ message: t.linkCopied, key: `copy-${post.id}` });
    } catch {
      toast({ message: t.linkFailed, tone: "error", key: `copy-${post.id}` });
    }
  }

  async function share(post: Post) {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: post.title, url: postUrl(post.id) });
      } catch {
        // Closing the native share sheet is not a failure.
      }
      return;
    }
    await copyLink(post);
  }

  async function confirmDelete() {
    if (!deleting || busy) return;
    setBusy(true);
    const ok = await data.deletePost(deleting.id);
    setBusy(false);
    setDeleting(null);
    toast(ok ? { message: t.deletePost.deleted } : { message: t.deletePost.failed, tone: "error" });
  }

  const dialogs = (
    <>
      <ReportDialog
        subject={reporting ? t.report.subjectPost : null}
        onClose={() => setReporting(null)}
        onSubmit={(reason) => {
          if (reporting) fileReport("post", reporting.id, ME_ID, reason);
          setReporting(null);
          toast({ message: t.comments.reportSent });
        }}
      />
      <Dialog
        open={deleting !== null}
        role="alertdialog"
        dismissible={!busy}
        onClose={() => !busy && setDeleting(null)}
        title={t.deletePost.title}
        description={t.deletePost.body}
        actions={
          <>
            <Button variant="secondary" disabled={busy} onClick={() => setDeleting(null)}>
              {t.deletePost.cancel}
            </Button>
            <Button variant="danger" loading={busy} onClick={() => void confirmDelete()}>
              {t.deletePost.confirm}
            </Button>
          </>
        }
      />
    </>
  );

  return {
    share: (post) => void share(post),
    copyLink: (post) => void copyLink(post),
    report: (post) => {
      if (!actions.requireAccount(t.comments.askReport)) setReporting(post);
    },
    askDelete: setDeleting,
    dialogs,
  };
}
