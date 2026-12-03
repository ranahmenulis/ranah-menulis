import type { Metadata } from "next";
import { CommunityGuidelinesView } from "@/features/legal/components/legal-document-view";
import { pageTitle } from "@/lib/i18n/metadata";

export async function generateMetadata(): Promise<Metadata> {
  return { title: await pageTitle("communityGuidelines") };
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = (await searchParams).dari;
  const from = typeof raw === "string" ? raw : undefined;
  return <CommunityGuidelinesView from={from} />;
}
