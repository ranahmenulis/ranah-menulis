"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { DISCOVER_HREF, NEW_POST_HREF } from "@/features/app-shell/nav";
import { useViewer } from "@/lib/viewer";
import { format, useT } from "@/lib/i18n/provider";
import { ME_ID } from "../../fixtures/authors";
import { useCommunity } from "../../hooks/use-community";
import { usePostActions } from "../../hooks/use-post-actions";
import { authorOf, canEditPost, relatedPosts } from "../../post-model";
import { mark } from "../../storage/post-store";
import { postStore } from "../../storage/store";
import { CommentsSection } from "./comments-section";
import { PostActionBar } from "./post-action-bar";
import { PostArticle } from "./post-article";
import { GuestAside, PostError, PostGone, PostSkeleton } from "./post-states";
import { RelatedPosts } from "./related-posts";
import { fileReport } from "../../moderation/report-store";
import { ReportDialog } from "./report-dialog";

/**
 * A post with its replies (COM-04..06, DESIGN.md 6.9): one 680px column, then the comments, then
 * related reading. Readable without an account; anything that needs one asks to sign in.
 */
export function PostView({ postId }: { postId: string }) {
  const t = useT().post;
  const router = useRouter();
  const data = useCommunity(postStore);
  const guest = useViewer() === "tamu";
  const actions = usePostActions(data, guest);
  const toast = useToast();
  const [reportingPost, setReportingPost] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const post = data.posts.find((p) => p.id === postId) ?? null;
  const commentCount = data.comments.filter((c) => c.postId === postId).length;
  const related = useMemo(
    () =>
      post
        ? relatedPosts(
            post,
            data.posts.filter((p) => p.visibility === "publik"),
          )
        : [],
    [post, data.posts],
  );

  const moreFromAuthor = useMemo(
    () =>
      post
        ? data.posts
            .filter(
              (p) => p.authorId === post.authorId && p.id !== post.id && p.visibility === "publik",
            )
            .sort((a, b) => b.publishedAt - a.publishedAt)
            .slice(0, 3)
        : [],
    [post, data.posts],
  );

  if (data.status === "loading") return <PostSkeleton />;
  if (data.status === "error") return <PostError onRetry={data.reload} />;
  if (!post) return <PostGone />;

  const author = authorOf(post.authorId);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast({ message: t.linkCopied, key: "copy" });
    } catch {
      toast({ message: t.linkFailed, tone: "error", key: "copy" });
    }
  }

  async function share() {
    // The native share sheet when the browser has one; otherwise the same as copying the link.
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: post?.title, url: window.location.href });
      } catch {
        // Closing the sheet is not a failure.
      }
      return;
    }
    await copyLink();
  }

  const isOwnPost = !guest && post.authorId === ME_ID;

  async function handleDelete() {
    if (deleting) return;
    setDeleting(true);
    const ok = await data.deletePost(post!.id);
    setDeleting(false);
    setConfirmDelete(false);
    if (ok) {
      toast({ message: t.deletePost.deleted });
      router.push(DISCOVER_HREF);
    } else {
      toast({ message: t.deletePost.failed, tone: "error" });
    }
  }

  const bar = {
    appreciations: post.appreciations,
    comments: commentCount,
    appreciated: data.marks[mark.appreciated(post.id)] ?? false,
    saved: data.marks[mark.saved(post.id)] ?? false,
    onAppreciate: () => actions.appreciate(post.id),
    onSave: () => actions.save(post.id),
    onShare: () => void share(),
    onCopyLink: () => void copyLink(),
    onReport: () => {
      if (!actions.requireAccount(t.comments.askReport)) setReportingPost(true);
    },
    ...(isOwnPost && canEditPost(post, data.now)
      ? { onEdit: () => router.push(`${NEW_POST_HREF}/${post.id}`) }
      : {}),
    ...(isOwnPost ? { onDelete: () => setConfirmDelete(true) } : {}),
  };

  return (
    <div className="mx-auto flex max-w-266 justify-center gap-16 md:pt-4">
      <div className="w-full max-w-164 min-w-0">
        <PostArticle
          post={post}
          now={data.now}
          showFollow={post.authorId !== ME_ID}
          following={data.following(post.authorId)}
          requested={actions.requested(post.authorId)}
          onFollow={(a) => actions.follow(a.id, a.name)}
        />
        <PostActionBar {...bar} />
        <CommentsSection post={post} data={data} guest={guest} actions={actions} />
        <RelatedPosts
          posts={moreFromAuthor}
          title={format(t.related.moreFrom, { name: author.name })}
        />
        <RelatedPosts posts={related.filter((p) => !moreFromAuthor.some((m) => m.id === p.id))} />
      </div>

      {guest && <GuestAside authorName={author.name} />}

      <ReportDialog
        subject={reportingPost ? t.report.subjectPost : null}
        onClose={() => setReportingPost(false)}
        onSubmit={(reason) => {
          fileReport("post", postId, ME_ID, reason);
          setReportingPost(false);
          toast({ message: t.comments.reportSent });
        }}
      />
      <Dialog
        open={confirmDelete}
        role="alertdialog"
        dismissible={!deleting}
        onClose={() => !deleting && setConfirmDelete(false)}
        title={t.deletePost.title}
        description={t.deletePost.body}
        actions={
          <>
            <Button variant="secondary" disabled={deleting} onClick={() => setConfirmDelete(false)}>
              {t.deletePost.cancel}
            </Button>
            <Button variant="danger" loading={deleting} onClick={() => void handleDelete()}>
              {t.deletePost.confirm}
            </Button>
          </>
        }
      />
      {actions.guestDialog}
    </div>
  );
}
