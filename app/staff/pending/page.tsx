import { Suspense } from "react";
import { getSession } from "@/lib/admin-auth";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { StaffPendingView } from "./pending-view";

async function StaffPendingSession() {
  const session = await getSession();
  return <StaffPendingView initialStatus={session.status} initialRole={session.role} />;
}

export default function StaffPendingPage() {
  return (
    <Suspense fallback={<CardSkeleton />}>
      <StaffPendingSession />
    </Suspense>
  );
}
