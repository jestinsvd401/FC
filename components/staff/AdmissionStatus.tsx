"use client";

import { useLanguage } from "@/components/providers/LanguageProvider";

export function AdmissionStatus({ status }: { status: string | null | undefined }) {
  const { dictionary } = useLanguage();
  if (!status) return null;
  const label =
    status === "ADMITTED"
      ? dictionary.staff.admitted
      : status === "REJECTED"
        ? dictionary.staff.rejected
        : dictionary.staff.pending;
  const tone =
    status === "ADMITTED"
      ? "bg-emerald-200"
      : status === "REJECTED"
        ? "bg-red-200"
        : "bg-amber-200";
  return (
    <p className={`rounded-xl border-4 border-zinc-950 px-3 py-2 font-black ${tone}`}>
      {dictionary.staff.status}: {label}
    </p>
  );
}
