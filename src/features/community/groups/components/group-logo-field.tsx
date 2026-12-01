"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { usePostImage } from "../../hooks/use-post-image";
import { useT } from "@/lib/i18n/provider";

/** Optional circle logo uploader; reuses the public `community-images` compression/upload hook. */
export function GroupLogoField({
  id,
  logoUrl,
  onChange,
}: {
  id: string;
  logoUrl?: string;
  onChange: (next?: string) => void;
}) {
  const t = useT().groups.dialogs;
  const inputRef = useRef<HTMLInputElement>(null);
  const { pick, error, busy, clearError } = usePostImage((image) => {
    onChange(image.src);
  });

  return (
    <Field id={id} label={t.logoLabel} optional hint={t.logoHint} error={error ?? undefined}>
      <div className="flex flex-wrap items-center gap-3">
        {logoUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={logoUrl}
            alt=""
            className="size-12 shrink-0 rounded-full border border-line object-cover"
          />
        )}
        <input
          id={id}
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void pick(file);
          }}
        />
        <Button
          type="button"
          variant="secondary"
          size="sm"
          loading={busy}
          onClick={() => {
            clearError();
            inputRef.current?.click();
          }}
        >
          {logoUrl ? t.logoChange : t.logoPick}
        </Button>
        {logoUrl && (
          <Button
            type="button"
            variant="text"
            size="sm"
            disabled={busy}
            onClick={() => {
              clearError();
              onChange(undefined);
            }}
          >
            {t.logoRemove}
          </Button>
        )}
      </div>
    </Field>
  );
}
