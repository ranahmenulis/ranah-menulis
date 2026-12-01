import type { Metadata } from "next";
import { pageTitle } from "@/lib/i18n/metadata";
import { SignUpForm } from "@/features/account/components/sign-up-form";
import { NEXT_PARAM } from "@/features/account/redirect";
import { redirectIfSignedIn } from "@/features/account/redirect-if-signed-in";

export async function generateMetadata(): Promise<Metadata> {
  return { title: await pageTitle("signUp"), robots: { index: false } };
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await redirectIfSignedIn((await searchParams)[NEXT_PARAM]);
  return <SignUpForm />;
}
