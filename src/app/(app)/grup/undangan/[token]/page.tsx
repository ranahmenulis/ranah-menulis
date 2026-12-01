import type { Metadata } from "next";
import { Suspense } from "react";
import { GroupInviteLanding } from "@/features/community/groups/components/group-invite-landing";
import { GroupLoading } from "@/features/community/groups/components/group-view";

export const metadata: Metadata = {
  title: "Undangan Lingkar Menulis",
};

async function InviteLoader({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <GroupInviteLanding token={decodeURIComponent(token)} />;
}

export default function GroupInvitePage({ params }: { params: Promise<{ token: string }> }) {
  return (
    <Suspense fallback={<GroupLoading />}>
      <InviteLoader params={params} />
    </Suspense>
  );
}
