"use client";

import { useCallback, useEffect, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { LOCALE_LABELS, type Locale } from "@/types/i18n";

type Member = {
  id: string;
  email: string;
  displayName: string;
  role: string;
  languagePref: string;
  staffStatus: "PENDING" | "ADMITTED" | "REJECTED";
  organization: string;
};

export default function SuperAdminPage() {
  const { dictionary } = useLanguage();
  const [items, setItems] = useState<Member[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setError(false);
    const params = new URLSearchParams({ q, page: String(page), pageSize: "8" });
    void fetch(`/api/staff/members?${params}`)
      .then((response) => {
        if (!response.ok) throw new Error("list");
        return response.json() as Promise<{ items: Member[]; total: number }>;
      })
      .then((data) => {
        setItems(data.items);
        setTotal(data.total);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [page, q]);

  useEffect(() => {
    load();
  }, [load]);

  async function setStatus(id: string, staffStatus: Member["staffStatus"]) {
    await fetch("/api/staff/members", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, staffStatus }),
    });
    load();
  }

  const pages = Math.max(1, Math.ceil(total / 8));
  const statusLabel = {
    PENDING: dictionary.staff.pending,
    ADMITTED: dictionary.staff.admitted,
    REJECTED: dictionary.staff.rejected,
  };

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-black">{dictionary.staff.queueTitle}</h1>
      <input
        value={q}
        onChange={(event) => {
          setPage(1);
          setQ(event.target.value);
        }}
        placeholder={dictionary.common.search}
        className="min-h-12 w-full min-w-0 rounded-xl border-4 border-zinc-950 px-3 font-semibold"
      />
      {loading ? <CardSkeleton /> : null}
      {error ? <ErrorState message={dictionary.common.error} onRetry={load} /> : null}
      {!loading && !error && items.length === 0 ? <EmptyState title={dictionary.staff.queueEmpty} /> : null}
      <ul className="space-y-2">
        {items.map((member) => (
          <li key={member.id} className="rounded-xl border-4 border-zinc-950 bg-white p-3">
            <p className="font-black break-all">{member.displayName || member.email}</p>
            <p className="text-sm font-bold break-all">{member.email}</p>
            <p className="text-sm font-bold">
              {member.role} · {statusLabel[member.staffStatus]} ·{" "}
              {member.languagePref in LOCALE_LABELS
                ? LOCALE_LABELS[member.languagePref as Locale]
                : member.languagePref}
            </p>
            {member.organization ? <p className="text-sm font-semibold">{member.organization}</p> : null}
            {member.role !== "SUPER_ADMIN" ? (
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void setStatus(member.id, "ADMITTED")}
                  className="min-h-12 rounded-lg border-4 border-zinc-950 bg-emerald-800 px-3 text-sm font-black text-white"
                >
                  {dictionary.staff.admit}
                </button>
                <button
                  type="button"
                  onClick={() => void setStatus(member.id, "REJECTED")}
                  className="min-h-12 rounded-lg border-4 border-zinc-950 bg-red-700 px-3 text-sm font-black text-white"
                >
                  {dictionary.staff.reject}
                </button>
              </div>
            ) : null}
          </li>
        ))}
      </ul>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => setPage((value) => value - 1)}
          className="min-h-12 flex-1 rounded-xl border-4 border-zinc-950 font-black disabled:opacity-40"
        >
          {dictionary.admin.prev}
        </button>
        <button
          type="button"
          disabled={page >= pages}
          onClick={() => setPage((value) => value + 1)}
          className="min-h-12 flex-1 rounded-xl border-4 border-zinc-950 font-black disabled:opacity-40"
        >
          {dictionary.admin.next}
        </button>
      </div>
    </div>
  );
}
