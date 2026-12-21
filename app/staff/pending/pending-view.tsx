"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { AdmissionStatus } from "@/components/staff/AdmissionStatus";
import { postLoginPath } from "@/lib/staff-roles";

export function StaffPendingView({
  initialStatus,
  initialRole,
}: {
  initialStatus: string | null;
  initialRole: string | null;
}) {
  const { dictionary } = useLanguage();
  const router = useRouter();
  const [status, setStatus] = useState<string | null>(initialStatus);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    async function check() {
      try {
        const response = await fetch("/api/auth/me");
        const data = (await (response.ok ? response.json() : null)) as
          | { item?: { staffStatus: string; role: string } }
          | null;
        const next = data?.item?.staffStatus ?? null;
        const role = data?.item?.role ?? initialRole;
        setStatus(next);
        if (data?.item && next === "ADMITTED") {
          router.replace(postLoginPath(role ?? data.item.role, next));
          router.refresh();
        }
      } catch {
        setStatus(initialStatus);
      }
    }
    void check();
    timer = setInterval(() => void check(), 2500);
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [initialRole, initialStatus, router]);

  const rejected = status === "REJECTED";

  return (
    <div className="space-y-4 rounded-2xl border-4 border-zinc-950 bg-white p-5">
      <h1 className="text-3xl font-black">
        {rejected ? dictionary.staff.rejectedTitle : dictionary.staff.pendingTitle}
      </h1>
      <p className="text-lg font-semibold">
        {rejected ? dictionary.staff.rejectedBody : dictionary.staff.pendingBody}
      </p>
      <AdmissionStatus status={status} />
    </div>
  );
}
