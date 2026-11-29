import type { Metadata } from "next";
import { pageTitle } from "@/lib/i18n/metadata";
import { Suspense } from "react";
import { ComposeLoading } from "@/features/community/components/compose/compose-states";
import { ComposeView } from "@/features/community/components/compose/compose-view";

export async function generateMetadata(): Promise<Metadata> {
  return { title: await pageTitle("writePost"), robots: { index: false } };
}

/**
 * Full-screen like the editor, so it sits outside the (app) frame. The writing surface generates
 * ids at render time, so it needs to sit behind Suspense.
 */
export default function Page() {
  return (
    <Suspense fallback={<ComposeLoading />}>
      <ComposeView draftId={null} />
    </Suspense>
  );
}
