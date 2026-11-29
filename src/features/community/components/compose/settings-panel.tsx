"use client";

import type { Dispatch } from "react";
import { Notice } from "@/components/ui/states";
import { useT } from "@/lib/i18n/provider";
import type { ComposeAction, ComposeState } from "../../compose-state";
import { CoverImageField } from "./cover-image-field";

type Props = {
  state: ComposeState;
  dispatch: Dispatch<ComposeAction>;
  hint: string | null;
};

/**
 * Settings beside the text (COM-01): the optional photo and the notice that this text becomes
 * public in Community. Kind, genre and audience are gone (client, 29 November 2026); the notice
 * cannot be closed (AC-15).
 */
export function SettingsPanel({ state, dispatch, hint }: Props) {
  const t = useT().compose.settings;
  return (
    <div className="grid gap-6">
      <CoverImageField image={state.image} dispatch={dispatch} />

      <div className="grid gap-3">
        <Notice>
          {state.image ? t.noticeImage : t.noticeText} {t.noticeTail}
        </Notice>

        {hint && <p className="text-sm text-ink-muted">{hint}</p>}
      </div>
    </div>
  );
}
