"use client";

import type { CSSProperties } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { PostBoard } from "@/components/illustrations/compose-art";
import { DISCOVER_HREF, HOME_HREF, STUDIO_HREF } from "@/features/app-shell/nav";
import { format, useT } from "@/lib/i18n/provider";
import { useFormat } from "@/lib/i18n/use-format";
import { usePostLabel } from "../../hooks/use-post-label";
import { wordsOf } from "../../post-model";
import type { StoredPost } from "../../storage/post-store";

const step = (i: number) => ({ "--i": i }) as CSSProperties;

/**
 * Success without confetti: one sentence, a summary, and where to go next (DESIGN.md 7.3). It rises
 * in like the milestone screens (7.7) and the summary's rules are drawn from the left; still under
 * reduced motion.
 */
export function PublishDone({ post }: { post: StoredPost }) {
  const toast = useToast();
  const postLabel = usePostLabel();
  const t = useT().compose.done;
  const { number } = useFormat();
  const href = `/postingan/${post.id}`;
  const label = postLabel();

  async function copy() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${href}`);
      toast({ message: t.linkCopied, key: "copy" });
    } catch {
      toast({ message: t.linkFailed, tone: "error", key: "copy" });
    }
  }

  return (
    <div
      role="status"
      className="relative mx-auto my-8 grid max-w-190 gap-6 overflow-hidden rounded-2xl border border-line bg-surface bg-linear-to-br from-surface from-50% to-accent-subtle p-6 shadow-card md:my-14 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-10 md:p-10"
    >
      {/* The sheet pinned on the board; the rings spread from it once (reduced motion: none). */}
      <div className="relative order-first justify-self-center md:order-last">
        <div aria-hidden className="rm-halo pointer-events-none absolute inset-0">
          <span style={step(0)} />
          <span style={step(1)} />
          <span style={step(2)} />
        </div>
        <PostBoard published className="relative h-32 w-auto md:h-48" />
      </div>
      <div className="grid min-w-0 justify-items-start gap-4">
        <h1
          style={step(-3)}
          className="rm-rise-in font-serif text-[28px] leading-9 font-semibold md:text-[32px] md:leading-10"
        >
          {t.title}
        </h1>
        <p className="rm-rise-in max-w-140 text-base text-ink-muted" style={step(-2)}>
          {post.visibility === "grup"
            ? format(t.groupBody, { group: post.groupName ?? "" })
            : t.publicBody}
          {post.sourceTitle && ` ${format(t.sourceKept, { title: post.sourceTitle })}`}
        </p>
        <div className="rm-rise-in relative grid w-full gap-1 py-5" style={step(-1)}>
          <span
            aria-hidden
            className="rm-page-line absolute inset-x-0 top-0 h-px bg-line"
            style={step(3)}
          />
          <span
            aria-hidden
            className="rm-page-line absolute inset-x-0 bottom-0 h-px bg-line"
            style={step(5)}
          />
          <span className="text-[13px] leading-[18px] text-ink-muted">
            {label} · {post.visibility ? t.visibility[post.visibility] : ""} ·{" "}
            {format(t.wordsMeta, { words: number(wordsOf(post.blocks)) })}
          </span>
          <b className="font-serif text-xl leading-7 font-semibold wrap-anywhere">{post.title}</b>
        </div>
        <div className="rm-rise-in flex flex-wrap items-center gap-2" style={step(0)}>
          <ButtonLink href={href}>{t.view}</ButtonLink>
          <Button variant="secondary" onClick={() => void copy()}>
            {t.copyLink}
          </Button>
        </div>
        <nav
          aria-label={t.navLabel}
          className="rm-rise-in flex flex-wrap items-center gap-x-2"
          style={step(1)}
        >
          <ButtonLink href={HOME_HREF} variant="text" className="px-0!">
            {t.toHome}
          </ButtonLink>
          {post.sourceDocId && (
            <ButtonLink href={STUDIO_HREF} variant="text" className="px-0!">
              {t.toStudio}
            </ButtonLink>
          )}
          <ButtonLink href={DISCOVER_HREF} variant="text" className="px-0!">
            {t.toCommunity}
          </ButtonLink>
        </nav>
      </div>
    </div>
  );
}
