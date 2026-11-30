"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";

export default function StaffPendingPage() {
  const { dictionary } = useLanguage();
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    void fetch("/api/auth/me")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { item?: { staffStatus: string } } | null) => {
        setStatus(data?.item?.staffStatus ?? null);
      })
      .catch(() => setStatus(null));
  }, []);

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
