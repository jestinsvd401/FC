"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { postLoginPath } from "@/lib/staff-roles";

export default function StaffPendingPage() {
  const { dictionary } = useLanguage();
  const router = useRouter();
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    async function check() {
      try {
        const response = await fetch("/api/auth/me");
        const data = (await (response.ok ? response.json() : null)) as
          | { item?: { staffStatus: string; role: string } }
          | null;
        const next = data?.item?.staffStatus ?? null;
        setStatus(next);
        if (data?.item && next === "ADMITTED") {
          router.replace(postLoginPath(data.item.role, next));
          router.refresh();
        }
      } catch {
        setStatus(null);
      }
    }
    void check();
    timer = setInterval(() => void check(), 2500);
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [router]);

  const rejected = status === "REJECTED";

  return (
    <div className="space-y-4 rounded-2xl border-4 border-zinc-950 bg-white p-5">
      <h1 className="text-3xl font-black">
        {rejected ? dictionary.staff.rejectedTitle : dictionary.staff.pendingTitle}
      </h1>
      <p className="text-lg font-semibold">
        {rejected ? dictionary.staff.rejectedBody : dictionary.staff.pendingBody}
      </p>
    </div>
  );
}
