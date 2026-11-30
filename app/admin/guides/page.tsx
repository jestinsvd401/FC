"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { guideSchema } from "@/lib/admin-schemas";
import type { GuideRecord } from "@/types/catalog";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";

type FormValues = {
  category: "HEALTH" | "SAFETY" | "HOME_COUNTRY";
  language: string;
  title: string;
  content: string;
};

export default function AdminGuidesPage() {
  const { dictionary } = useLanguage();
  const [items, setItems] = useState<GuideRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [mediaUrl, setMediaUrl] = useState("");
  const form = useForm<FormValues>({
    resolver: zodResolver(guideSchema.omit({ imageUrl: true })),
    defaultValues: { category: "SAFETY", language: "en", title: "", content: "" },
  });

  const load = useCallback(() => {
    setLoading(true);
    setError(false);
    const params = new URLSearchParams({ q, page: String(page), pageSize: "8" });
    void fetch(`/api/admin/guides?${params}`)
      .then((response) => {
        if (!response.ok) throw new Error("list");
        return response.json() as Promise<{ items: GuideRecord[]; total: number }>;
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

  async function onSubmit(values: FormValues) {
    const response = await fetch("/api/admin/guides", {
      method: editing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing ? { ...values, id: editing, imageUrl: mediaUrl || null } : { ...values, imageUrl: mediaUrl || null }),
    });
    if (response.ok) {
      setEditing(null);
      form.reset();
      load();
    }
  }

  const pages = Math.max(1, Math.ceil(total / 8));

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-black">{dictionary.admin.guides}</h1>
      <input
        value={q}
        onChange={(event) => {
          setPage(1);
          setQ(event.target.value);
        }}
        placeholder={dictionary.common.search}
        className="min-h-12 w-full min-w-0 rounded-xl border-4 border-zinc-950 px-3 font-semibold"
      />
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-2 rounded-2xl border-4 border-zinc-950 bg-white p-3">
        <select {...form.register("category")} className="min-h-12 w-full rounded-xl border-4 border-zinc-950 px-3 font-bold">
          <option value="SAFETY">SAFETY</option>
          <option value="HEALTH">HEALTH</option>
          <option value="HOME_COUNTRY">HOME_COUNTRY</option>
        </select>
        <input {...form.register("language")} placeholder="en" className="min-h-12 w-full min-w-0 rounded-xl border-4 border-zinc-950 px-3 font-semibold" />
        <input {...form.register("title")} placeholder={dictionary.admin.title} className="min-h-12 w-full min-w-0 rounded-xl border-4 border-zinc-950 px-3 font-semibold" />
        <textarea {...form.register("content")} className="min-h-28 w-full min-w-0 rounded-xl border-4 border-zinc-950 px-3 font-semibold" />
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,application/pdf"
          className="min-h-12 w-full font-semibold"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (!file) return;
            const data = new FormData();
            data.set("file", file);
            void fetch("/api/admin/media", { method: "POST", body: data })
              .then((response) => (response.ok ? response.json() : null))
              .then((result: { url?: string } | null) => {
                if (result?.url) setMediaUrl(result.url);
              });
          }}
        />
        <button type="submit" className="min-h-12 w-full rounded-xl border-4 border-zinc-950 bg-amber-300 font-black">
          {editing ? dictionary.admin.save : dictionary.admin.add}
        </button>
      </form>
      {loading ? <CardSkeleton /> : null}
      {error ? <ErrorState message={dictionary.common.error} onRetry={load} /> : null}
      {!loading && !error && items.length === 0 ? <EmptyState title={dictionary.common.noResults} /> : null}
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item.id} className="rounded-xl border-4 border-zinc-950 bg-white p-3">
            <p className="font-black break-words">
              {item.language} · {item.category} · {item.title}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                className="min-h-11 rounded-lg border-4 border-zinc-950 px-3 font-black"
                onClick={() => {
                  setEditing(item.id);
                  setMediaUrl(item.imageUrl ?? "");
                  form.reset({
                    category: item.category,
                    language: item.language,
                    title: item.title,
                    content: item.content,
                  });
                }}
              >
                {dictionary.admin.edit}
              </button>
              <button
                type="button"
                className="min-h-11 rounded-lg border-4 border-zinc-950 bg-red-600 px-3 font-black text-white"
                onClick={() => void fetch(`/api/admin/guides?id=${item.id}`, { method: "DELETE" }).then(load)}
              >
                {dictionary.admin.delete}
              </button>
            </div>
          </li>
        ))}
      </ul>
      <div className="flex gap-2">
        <button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="min-h-12 flex-1 rounded-xl border-4 border-zinc-950 font-black disabled:opacity-40">
          {dictionary.admin.prev}
        </button>
        <button type="button" disabled={page >= pages} onClick={() => setPage((value) => value + 1)} className="min-h-12 flex-1 rounded-xl border-4 border-zinc-950 font-black disabled:opacity-40">
          {dictionary.admin.next}
        </button>
      </div>
    </div>
  );
}
