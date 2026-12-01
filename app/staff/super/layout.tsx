import type { ReactNode } from "react";

export default function SuperAdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative z-10 rounded-2xl border-4 border-zinc-950 bg-zinc-50/95 p-3 text-zinc-950 shadow-[6px_6px_0_#09090b] backdrop-blur-md sm:p-4">
      {children}
    </div>
  );
}
