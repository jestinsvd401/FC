"use client";

import { useCallback, useEffect, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/ErrorState";

type Stats = { activeChats: number; checkIns: number; clinics: number };

export default function AdminDashboardPage() {
  const { dictionary } = useLanguage();
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploaded, setUploaded] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(false);
    void fetch("/api/admin/stats")
      .then((response) => {
        if (!response.ok) throw new Error("stats");
        return response.json() as Promise<Stats>;
      })
      .then(setStats)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <CardSkeleton />;
  if (error || !stats) {
    return <ErrorState message={dictionary.common.error} onRetry={load} />;
  }

  const cards = [
    { label: dictionary.admin.activeChats, value: stats.activeChats },
    { label: dictionary.admin.checkIns, value: stats.checkIns },
    { label: dictionary.admin.clinicCount, value: stats.clinics },
  ];

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-black">{dictionary.admin.dashboard}</h1>
      <div className="grid gap-3 sm:grid-cols-3">
        {cards.map((card) => (
          <article
            key={card.label}
            className="rounded-2xl border-4 border-zinc-950 bg-zinc-950 p-4 text-amber-300"
          >
            <p className="text-sm font-bold">{card.label}</p>
            <p className="mt-1 text-4xl font-black">{card.value}</p>
          </article>
        ))}
      </div>
      <form
        className="space-y-2 rounded-2xl border-4 border-zinc-950 bg-white p-3"
        onSubmit={(event) => {
          event.preventDefault();
          const input = event.currentTarget.elements.namedItem("file");
          const file = input instanceof HTMLInputElement ? input.files?.[0] : undefined;
          if (!file) return;
          const data = new FormData();
          data.set("file", file);
          void fetch("/api/admin/media", { method: "POST", body: data })
            .then((response) => (response.ok ? response.json() : null))
            .then((result: { url?: string } | null) => {
              if (result?.url) setUploaded(result.url);
            });
        }}
      >
        <p className="font-black">{dictionary.super.uploadMedia}</p>
        <p className="text-sm font-semibold">{dictionary.super.mediaHint}</p>
        <input name="file" type="file" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,application/pdf" className="min-h-12 w-full font-semibold" />
        <button type="submit" className="min-h-12 w-full rounded-xl border-4 border-zinc-950 bg-amber-300 font-black">
          {dictionary.super.uploadMedia}
        </button>
        {uploaded ? (
          <a href={uploaded} className="block break-all text-sm font-black underline">
            {uploaded}
          </a>
        ) : null}
      </form>
    </div>
  );
}
