"use client";

import {
  BookmarkSimple,
  ChatCircle,
  Flag,
  Heart,
  Link as LinkIcon,
  PencilSimple,
  ShareNetwork,
  Trash,
} from "@phosphor-icons/react/dist/ssr";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Menu, type MenuEntry } from "@/components/ui/menu";
import { cn } from "@/lib/cn";
import { format, useT } from "@/lib/i18n/provider";
import type { Dictionary } from "@/lib/i18n/dictionaries";

type Props = {
  appreciations: number;
  comments: number;
  appreciated: boolean;
  saved: boolean;
  onAppreciate: () => void;
  onSave: () => void;
  onShare: () => void;
  onCopyLink: () => void;
  onReport: () => void;
  /** Shown for the author's own post within the 10-minute edit window (FB-0312-20). */
  onEdit?: () => void;
  /** Shown in place of Report when the current user owns the post (FB-0112-07). */
  onDelete?: () => void;
};

/** Press feedback on the icon only; the button keeps its opacity press state [usulan]. */
const pressIcon = "transition-transform duration-120 ease-(--ease-out) group-active:scale-90";

/** "Salin tautan" + optional "Edit tulisan" + "Hapus tulisan" (owner) or "Laporkan tulisan" (others). */
export function postMenu(
  {
    onCopyLink,
    onReport,
    onEdit,
    onDelete,
  }: Pick<Props, "onCopyLink" | "onReport" | "onEdit" | "onDelete">,
  t: Dictionary["post"]["bar"],
): MenuEntry[] {
  return [
    { id: "copy", label: t.copyLink, icon: <LinkIcon aria-hidden />, onSelect: onCopyLink },
    ...(onEdit
      ? [{ id: "edit", label: t.edit, icon: <PencilSimple aria-hidden />, onSelect: onEdit }]
      : []),
    { id: "sep", type: "separator" },
    onDelete
      ? {
          id: "delete",
          label: t.delete,
          icon: <Trash aria-hidden />,
          danger: true,
          onSelect: onDelete,
        }
      : { id: "report", label: t.report, icon: <Flag aria-hidden />, onSelect: onReport },
  ];
}

function Actions({
  appreciations,
  comments,
  appreciated,
  saved,
  onAppreciate,
  onSave,
  onShare,
}: Props): ReactNode {
  const t = useT().post.bar;
  // Bumped only when the heart is switched on, so it pops for that moment and never on load.
  const [pops, setPops] = useState(0);
  const count = (n: number) => <span className="tabular-nums">{n.toLocaleString("id-ID")}</span>;
  const desktopText = (label: string) => <span className="max-md:hidden">{label}</span>;
  return (
    <>
      <Button
        variant="text"
        aria-pressed={appreciated}
        aria-label={format(t.appreciateAria, { count: String(appreciations) })}
        onClick={() => {
          if (!appreciated) setPops((n) => n + 1);
          onAppreciate();
        }}
        className={cn("group gap-1.5! px-2.5! font-normal!", appreciated && "text-ink!")}
      >
        <Heart
          key={pops}
          size={20}
          weight={appreciated ? "fill" : "regular"}
          aria-hidden
          className={cn(pressIcon, appreciated && pops > 0 && "rm-heart-pop")}
        />
        {desktopText(`${t.appreciate} `)}
        {count(appreciations)}
      </Button>
      <a
        href="#komentar"
        aria-label={format(t.commentsAria, { count: String(comments) })}
        className="inline-flex h-10 items-center gap-1.5 rounded-full px-2.5 text-sm text-ink-muted no-underline hover:text-ink"
      >
        <ChatCircle size={20} aria-hidden />
        {desktopText(`${t.comments} `)}
        {count(comments)}
      </a>
      <Button
        variant="text"
        onClick={onShare}
        aria-label={t.share}
        className="gap-1.5! px-2.5! font-normal!"
      >
        <ShareNetwork size={20} aria-hidden />
        {desktopText(t.share)}
      </Button>
      <Button
        variant="text"
        aria-pressed={saved}
        onClick={onSave}
        aria-label={saved ? t.saved : t.save}
        className={cn("group ml-auto gap-1.5! px-2.5! font-normal!", saved && "text-ink!")}
      >
        <BookmarkSimple
          size={20}
          weight={saved ? "fill" : "regular"}
          aria-hidden
          className={pressIcon}
        />
        {desktopText(saved ? t.saved : t.save)}
      </Button>
    </>
  );
}

/**
 * Inline action bar placed directly beneath the post body on both mobile and desktop,
 * above Comments (Substack Note style, client Wafiy 1 Dec 2026 / FB-0112-04).
 */
export function PostActionBar(props: Props) {
  const t = useT().post.bar;
  return (
    <div
      role="toolbar"
      aria-label={t.label}
      className="mt-4 border-b border-line pb-2.5 md:mt-5 md:pb-3"
    >
      <div className="-mx-2.5 flex items-center gap-0.5 md:gap-1">
        <Actions {...props} />
        <Menu label={t.more} items={postMenu(props, t)} />
      </div>
    </div>
  );
}
