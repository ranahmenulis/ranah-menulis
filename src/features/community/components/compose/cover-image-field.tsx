"use client";

import { ImageSquare } from "@phosphor-icons/react/dist/ssr";
import type { Dispatch } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { FilePickButton } from "@/components/ui/file-pick-button";
import { useT } from "@/lib/i18n/provider";
import type { ComposeAction } from "../../compose-state";
import { usePostImage } from "../../hooks/use-post-image";
import type { PostImage } from "../../types";

type Props = { image: PostImage | null; dispatch: Dispatch<ComposeAction> };

/**
 * One optional photo for the post. It is resized and turned into WebP on this device, and the
 * camera's location data is dropped. The alt text is required: without it the post cannot be
 * published (a reader who cannot see the photo still gets a description).
 */
export function CoverImageField({ image, dispatch }: Props) {
  const t = useT().compose.cover;
  const upload = usePostImage((next) => dispatch({ type: "image", image: next }));
  const altMissing = image !== null && image.alt.trim() === "";
  return (
    <div className={image || upload.error ? "grid basis-full gap-3" : "grid gap-3"}>
      {image ? (
        <div className="grid gap-3 rounded-xl border border-line bg-canvas/50 p-3.5">
          {/* A data URL or Storage URL; already resized on this device. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={image.src}
            alt=""
            width={image.width}
            height={image.height}
            className="block aspect-3/2 w-full max-w-sm rounded-xl bg-subtle object-cover"
          />
          <Field
            id="post-image-alt"
            label={t.altLabel}
            hint={t.altHint}
            error={altMissing ? t.altError : undefined}
          >
            <Input
              id="post-image-alt"
              type="text"
              maxLength={200}
              value={image.alt}
              aria-invalid={altMissing || undefined}
              onChange={(e) =>
                dispatch({ type: "image", image: { ...image, alt: e.target.value } })
              }
            />
          </Field>
          <div className="flex flex-wrap items-center gap-2">
            <FilePickButton kind="image" label={t.change} onPick={upload.pick}>
              {t.change}
            </FilePickButton>
            <Button
              variant="text"
              size="sm"
              onClick={() => {
                upload.clearError();
                dispatch({ type: "image", image: null });
              }}
            >
              {t.remove}
            </Button>
          </div>
          <p className="text-xs text-ink-muted">{t.publicNote}</p>
        </div>
      ) : (
        <FilePickButton
          kind="image"
          variant="text"
          label={t.add}
          onPick={upload.pick}
          disabled={upload.busy}
        >
          <ImageSquare size={22} aria-hidden />
          <span className="sr-only">{upload.busy ? t.processing : t.add}</span>
        </FilePickButton>
      )}
      {upload.error && (
        <p role="alert" className="text-sm text-danger">
          {upload.error}
        </p>
      )}
    </div>
  );
}
