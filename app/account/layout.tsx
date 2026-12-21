"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { StaffNav } from "@/components/staff/StaffNav";

export default function AccountLayout({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<string | null>("WORKER");
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    void fetch("/api/auth/me")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { item?: { role: string; staffStatus: string } } | null) => {
        setRole(data?.item?.role ?? null);
        setStatus(data?.item?.staffStatus ?? null);
      })
      .catch(() => {
        setRole(null);
        setStatus(null);
      });
  }, []);

  return (
    <div className="min-w-0">
      <StaffNav role={role} status={status} />
      {children}
    </div>
  );
}
