"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { StaffNav } from "@/components/staff/StaffNav";

export default function AccountLayout({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<string | null>("WORKER");

  useEffect(() => {
    void fetch("/api/auth/me")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { item?: { role: string } } | null) => {
        setRole(data?.item?.role ?? null);
      })
      .catch(() => setRole(null));
  }, []);

  return (
    <div className="min-w-0">
      <StaffNav role={role} />
      {children}
    </div>
  );
}
