"use client";

import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { useAccount } from "@/features/account/account-store";
import { cn } from "@/lib/cn";
import { useT } from "@/lib/i18n/provider";

type Props = {
  /** Visible to screen readers only; the field itself shows a placeholder. */
  label: string;
  placeholder: string;
  initialText?: string;
  /** The single ink button of the page is the top-level one; a reply uses the outline button. */
  primary: boolean;
  autoFocus?: boolean;
  onSubmit: (text: string) => Promise<boolean>;
  onCancel?: () => void;
};

/** Field + send button for a comment or a reply. The text stays when sending fails. */
export function CommentComposer({
  label,
  placeholder,
  initialText = "",
  primary,
  autoFocus,
  onSubmit,
  onCancel,
}: Props) {
  const t = useT().post.composer;
  const { profile } = useAccount();
  const [text, setText] = useState(initialText);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const empty = text.trim().length === 0;
  const inlineReply = Boolean(onCancel);

  async function send() {
    if (empty || sending) return;
    setSending(true);
    setFailed(false);
    const ok = await onSubmit(text.trim());
    setSending(false);
    if (ok) setText("");
    else setFailed(true);
  }

  return (
    <form
      className="grid gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        void send();
      }}
    >
      <div
        className={cn(
          "grid items-center gap-x-3 gap-y-2",
          inlineReply
            ? "grid-cols-[2rem_minmax(0,1fr)]"
            : "grid-cols-[2rem_minmax(0,1fr)] sm:grid-cols-[2rem_minmax(0,1fr)_auto]",
        )}
      >
        <Avatar name={profile.name} src={profile.avatar} size={32} />
        <label className="contents">
          <span className="sr-only">{label}</span>
          <Input
            type="text"
            value={text}
            placeholder={placeholder}
            autoFocus={autoFocus}
            aria-invalid={failed || undefined}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && onCancel?.()}
          />
        </label>
        <div
          className={cn(
            "flex items-center justify-end gap-2",
            inlineReply ? "col-span-full" : "col-span-full sm:col-span-1",
          )}
        >
          {onCancel && (
            <Button variant="text" size="sm" onClick={onCancel}>
              {t.cancel}
            </Button>
          )}
          <Button
            type="submit"
            size="sm"
            variant={primary ? "primary" : "secondary"}
            disabled={empty}
            loading={sending}
          >
            {t.send}
          </Button>
        </div>
      </div>
      {failed && (
        <p role="alert" className="pl-11 text-sm text-danger">
          {t.failed}
        </p>
      )}
    </form>
  );
}
