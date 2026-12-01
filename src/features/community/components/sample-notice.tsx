"use client";

import type { ReactNode } from "react";
import { Notice } from "@/components/ui/states";
import { isSamplePost } from "../post-model";

const hasSamples = (posts: readonly { id: string }[]) => posts.some((p) => isSamplePost(p.id));

/**
 * Says that some listed writing is example work by fictional authors. Draws nothing when the list
 * holds only real posts (or while it is empty), so it disappears once Community fills with people.
 */
export function SampleNotice({
  posts,
  hidden = false,
  className,
  children,
}: {
  posts: readonly { id: string }[];
  hidden?: boolean;
  className?: string;
  children: ReactNode;
}) {
  if (hidden || !hasSamples(posts)) return null;
  return <Notice className={className}>{children}</Notice>;
}

/** The hero's count label: plain, or admitting that part of the count is example writing. */
export function recentLabel(
  posts: readonly { id: string }[],
  labels: { recent: string; recentSample: string },
): string {
  return hasSamples(posts) ? labels.recentSample : labels.recent;
}
