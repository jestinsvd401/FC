"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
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
  const [role, setRole] = useState<string | null>(initialRole);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    async function check() {
      try {
        const response = await fetch("/api/auth/me");
        const data = (await (response.ok ? response.json() : null)) as
          | { item?: { staffStatus: string; role: string } }
          | null;
        const next = data?.item?.staffStatus ?? null;
        const nextRole = data?.item?.role ?? initialRole;
        setStatus(next);
        setRole(nextRole);
        if (data?.item && next === "ADMITTED") {
          router.replace(postLoginPath(nextRole ?? data.item.role, next));
          router.refresh();
        }
      } catch {
        setStatus(initialStatus);
        setRole(initialRole);
      }
    }
    void check();
    timer = setInterval(() => void check(), 2500);
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [initialRole, initialStatus, router]);

  const rejected = status === "REJECTED";
  const roleLabel =
    role === "WORKER"
      ? dictionary.staff.userAccount
      : role === "LANGUAGE_STAFF"
        ? dictionary.staff.registeredStaff
        : role === "ADMIN"
          ? dictionary.staff.administrators
          : null;

  return (
    <div className="space-y-4 rounded-2xl border-4 border-zinc-950 bg-white p-5">
      <h1 className="text-3xl font-black">
        {rejected ? dictionary.staff.rejectedTitle : dictionary.staff.pendingTitle}
      </h1>
      <p className="text-lg font-semibold">
        {rejected ? dictionary.staff.rejectedBody : dictionary.staff.pendingBody}
      </p>
      {roleLabel ? <p className="font-black">{roleLabel}</p> : null}
      <AdmissionStatus status={status} />
      <LanguageSwitcher labeled />
    </div>
  );
}
