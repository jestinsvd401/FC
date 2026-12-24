"use client";

import { useCallback, useEffect, useState } from "react";
import { KeyRound } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { ErrorState } from "@/components/ui/ErrorState";
import { CardSkeleton } from "@/components/ui/Skeleton";

type ResetRequest = {
  id: string;
  email: string;
  displayName: string;
  role: string;
  createdAt: string;
};

export function SuperPasswordResetRequests() {
  const { dictionary, locale } = useLanguage();
  const [items, setItems] = useState<ResetRequest[] | null>(null);
  const [error, setError] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [formError, setFormError] = useState("");

  const load = useCallback(() => {
    setError(false);
    void fetch("/api/super/password-resets", { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("list");
        return response.json() as Promise<{ items?: ResetRequest[] }>;
      })
      .then((data) => setItems(data.items ?? []))
      .catch(() => {
        setError(true);
        setItems([]);
      });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const roleLabel = (value: string) => {
    if (value === "WORKER") return dictionary.staff.userAccount;
    if (value === "LANGUAGE_STAFF") return dictionary.staff.registeredStaff;
    if (value === "ADMIN") return dictionary.staff.administrators;
    return value;
  };

  async function approve(id: string) {
    setBusyId(id);
    setFormError("");
    setNotice(null);
    try {
      const response = await fetch("/api/super/password-resets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action: "approve" }),
      });
      if (!response.ok) {
        setFormError(dictionary.common.error);
        return;
      }
      setNotice(dictionary.super.passwordApproved);
      load();
    } catch {
      setFormError(dictionary.common.error);
    } finally {
      setBusyId(null);
    }
  }

  if (items === null) return <CardSkeleton />;
  if (error) {
    return <ErrorState message={dictionary.common.error} onRetry={load} />;
  }

  return (
    <section className="space-y-3" data-testid="super-password-resets">
      <h2 className="flex items-center gap-2 text-2xl font-black">
        <KeyRound className="size-7" strokeWidth={2.5} aria-hidden />
        {dictionary.super.resetRequests}
      </h2>
      <p className="font-semibold leading-snug">{dictionary.super.resetRequestsHint}</p>
      {formError ? <ErrorState message={formError} /> : null}
      {notice ? (
        <p className="rounded-xl border-4 border-zinc-950 bg-emerald-200 px-4 py-3 text-lg font-black text-zinc-950">
          {notice}
        </p>
      ) : null}
      {items.length === 0 ? (
        <p className="rounded-xl border-4 border-zinc-950 bg-white px-4 py-3 font-black">
          {dictionary.super.resetRequestsEmpty}
        </p>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li
              key={item.id}
              className="rounded-2xl border-4 border-zinc-950 bg-amber-300 p-4 text-zinc-950 shadow-[4px_4px_0_#09090b]"
            >
              <p className="text-xl font-black">{item.displayName || item.email}</p>
              <p className="font-semibold">{item.email}</p>
              <p className="text-sm font-black uppercase">{roleLabel(item.role)}</p>
              <p className="text-sm font-semibold">
                {dictionary.super.requestedAt}:{" "}
                {new Date(item.createdAt).toLocaleString(locale === "zh-TW" ? "zh-TW" : locale)}
              </p>
              <button
                type="button"
                disabled={busyId === item.id}
                onClick={() => void approve(item.id)}
                className="mt-3 min-h-14 w-full rounded-xl border-4 border-zinc-950 bg-zinc-950 text-lg font-black text-amber-300 disabled:opacity-60"
              >
                {dictionary.super.approvePassword}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
