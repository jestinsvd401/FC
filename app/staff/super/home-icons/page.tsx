"use client";

import { useCallback, useEffect, useState } from "react";
import { SuperHubNav } from "@/components/staff/SuperHubNav";
import { useLanguage } from "@/components/providers/LanguageProvider";
import type { HomeIconRecord } from "@/lib/home-icons";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/ErrorState";

export default function SuperHomeIconsPage() {
  const { dictionary } = useLanguage();
  const [items, setItems] = useState<HomeIconRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setError(false);
    void fetch("/api/super/home-icons")
      .then((response) => {
        if (!response.ok) throw new Error("list");
        return response.json() as Promise<{ items: HomeIconRecord[] }>;
      })
      .then((data) => setItems(data.items ?? []))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function update(id: string, patch: Partial<HomeIconRecord>) {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }

  async function save(item: HomeIconRecord) {
    await fetch("/api/super/home-icons", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item),
    });
    load();
  }

  return (
    <div className="space-y-4">
      <SuperHubNav />
      <h1 className="text-3xl font-black">{dictionary.super.homeIcons}</h1>
      <p className="font-semibold">{dictionary.super.homeIconsHint}</p>
      {loading ? <CardSkeleton /> : null}
      {error ? <ErrorState message={dictionary.common.error} onRetry={load} /> : null}
      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item.id} className="space-y-2 rounded-2xl border-4 border-zinc-950 bg-white p-3">
            <p className="font-black">{item.iconKey}</p>
            <label className="flex min-h-12 items-center gap-2 font-black">
              <input
                type="checkbox"
                className="size-6"
                checked={item.enabled}
                onChange={(event) => update(item.id, { enabled: event.target.checked })}
              />
              {item.enabled ? dictionary.super.enabled : dictionary.super.disabled}
            </label>
            <input
              value={item.labelOverride}
              onChange={(event) => update(item.id, { labelOverride: event.target.value })}
              placeholder={dictionary.super.labelOverride}
              className="min-h-12 w-full rounded-xl border-4 border-zinc-950 px-3 font-semibold"
            />
            <input
              value={item.hintOverride}
              onChange={(event) => update(item.id, { hintOverride: event.target.value })}
              placeholder={dictionary.super.hintOverride}
              className="min-h-12 w-full rounded-xl border-4 border-zinc-950 px-3 font-semibold"
            />
            <input
              value={item.href}
              onChange={(event) => update(item.id, { href: event.target.value })}
              placeholder={dictionary.super.destination}
              className="min-h-12 w-full rounded-xl border-4 border-zinc-950 px-3 font-semibold"
            />
            <input
              type="number"
              value={item.sortOrder}
              onChange={(event) => update(item.id, { sortOrder: Number(event.target.value) })}
              className="min-h-12 w-full rounded-xl border-4 border-zinc-950 px-3 font-semibold"
            />
            <button
              type="button"
              onClick={() => void save(item)}
              className="min-h-12 w-full rounded-xl border-4 border-zinc-950 bg-zinc-950 font-black text-amber-300"
            >
              {dictionary.admin.save}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
