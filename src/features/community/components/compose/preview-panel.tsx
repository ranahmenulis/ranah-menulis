"use client";

import { Avatar } from "@/components/ui/avatar";
import { useAccount } from "@/features/account/account-store";
import { useT } from "@/lib/i18n/provider";
import { hasDropCap, PostText } from "../post/post-article";
import type { PostBlock, PostImage } from "../../types";
import { PostFigure } from "../post/post-figure";

type Props = {
  title: string;
  blocks: PostBlock[];
  image: PostImage | null;
};

/** The post exactly as a reader sees it, in the same typography as the post page. */
export function PreviewPanel({ title, blocks, image }: Props) {
  const { profile } = useAccount();
  const dict = useT();
  const t = dict.compose.preview;
  return (
    <section aria-label={t.label}>
      <h2 className="mb-3 text-sm font-medium">{t.label}</h2>
      <div className="rounded-2xl border border-line bg-surface p-5 shadow-card md:p-6">
        <p className="mb-4 font-serif text-[26px] leading-8 font-semibold wrap-anywhere text-ink-read">
          {title.trim() || <span className="text-ink-faint">{t.untitled}</span>}
        </p>
        <div className="mb-1 flex items-center gap-2 text-sm">
          <Avatar name={profile.name} src={profile.avatar} size={32} />
          {profile.name}
        </div>
        {image && <PostFigure image={image} bleed={false} />}
        <div className="pt-4 text-[17px] [&_.read-body]:text-[17px]! [&_.read-body]:leading-7!">
          {blocks.length > 0 ? (
            <PostText blocks={blocks} dropCap={hasDropCap(null)} />
          ) : (
            <p className="text-sm text-ink-muted">{t.empty}</p>
          )}
        </div>
      </div>
    </section>
  );
}
