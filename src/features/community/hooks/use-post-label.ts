"use client";

import { useT } from "@/lib/i18n/provider";
import { postLabel } from "../post-model";

/** `postLabel` bound to the interface language. */
export function usePostLabel() {
  const labels = useT().community.labels;
  return () => postLabel(labels);
}
