"use client";

import { useCallback, useEffect, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { MediaFileInput } from "@/components/ui/MediaFileInput";

type MediaListItem = {
  id: string;
  kind: "image" | "video" | "doc";
  mime: string;
  filename: string;
  url: string;
  createdAt: string;
};

export default function AdminMediaPage() {
  const { dictionary } = useLanguage();
  const [items, setItems] = useState<MediaListItem[] | null>(null);
  const [error, setError] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [posted, setPosted] = useState<string | null>(null);
  const [heroId, setHeroId] = useState<string | null>(null);
  const [isSuper, setIsSuper] = useState(false);

  const load = useCallback(() => {
    setError(false);
    void fetch("/api/admin/media")
      .then((response) => {
        if (!response.ok) throw new Error("list");
        return response.json() as Promise<{ items: MediaListItem[] }>;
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

  useEffect(() => {
    void fetch("/api/auth/me")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { item?: { role?: string } } | null) => {
        setIsSuper(data?.item?.role === "SUPER_ADMIN");
      })
      .catch(() => setIsSuper(false));
  }, []);

  async function onFile(file: File) {
    setBusy(true);
    setUploadError(null);
    try {
      const data = new FormData();
      data.set("file", file);
      const response = await fetch("/api/admin/media", { method: "POST", body: data });
      const result = (await response.json().catch(() => null)) as {
        error?: string;
        url?: string;
        kind?: "image" | "video" | "doc";
        id?: string;
      } | null;
      if (!response.ok) {
        setUploadError(result?.error || dictionary.common.error);
        return;
      }
      if (result?.id && (result.kind === "video" || result.kind === "image")) {
        setPosted(result.id);
      }
      load();
    } finally {
      setBusy(false);
    }
  }

  async function setHero(item: MediaListItem) {
    if (item.kind === "doc") return;
    setBusy(true);
    try {
      const response = await fetch("/api/admin/hero", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mediaUrl: item.url, mediaKind: item.kind }),
      });
      if (response.ok) setHeroId(item.id);
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    setBusy(true);
    try {
      await fetch(`/api/admin/media?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      load();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-black">{dictionary.admin.media}</h1>
      <p className="font-semibold">{dictionary.admin.mediaHint}</p>
      <form
        className="space-y-2 rounded-2xl border-4 border-zinc-950 bg-white p-3"
        onSubmit={(event) => event.preventDefault()}
      >
        <p className="font-black">{dictionary.super.uploadMedia}</p>
        <MediaFileInput disabled={busy} onFile={(file) => void onFile(file)} />
        <p className="text-xs font-semibold">{dictionary.super.mediaHint}</p>
        {uploadError ? <ErrorState message={uploadError} /> : null}
      </form>
      {items === null ? <CardSkeleton /> : null}
      {error ? <ErrorState message={dictionary.common.error} onRetry={load} /> : null}
      {items && items.length === 0 && !error ? <EmptyState title={dictionary.admin.mediaEmpty} /> : null}
      <ul className="grid gap-3">
        {(items ?? []).map((item) => (
          <li key={item.id} className="rounded-2xl border-4 border-zinc-950 bg-white p-3">
            {item.kind === "video" ? (
              <video src={item.url} className="max-h-48 w-full rounded-xl border-4 border-zinc-950 bg-zinc-950" controls playsInline muted />
            ) : item.kind === "image" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.url} alt="" className="max-h-48 w-full rounded-xl border-4 border-zinc-950 object-cover" />
            ) : (
              <a href={item.url} className="block break-all font-black underline">
                {item.filename}
              </a>
            )}
            <p className="mt-2 text-sm font-black">
              {item.filename} · {item.kind}
            </p>
            {posted === item.id ? <p className="text-sm font-black text-emerald-800">{dictionary.admin.postedHome}</p> : null}
            {heroId === item.id ? (
              <p className="text-sm font-black text-emerald-800">{dictionary.admin.heroSet}</p>
            ) : null}
            <div className="mt-2 flex flex-wrap gap-2">
              {isSuper && item.kind !== "doc" ? (
                <button
                  type="button"
                  disabled={busy}
                  className="min-h-11 rounded-xl border-4 border-zinc-950 bg-amber-300 px-3 text-sm font-black"
                  onClick={() => void setHero(item)}
                >
                  {dictionary.admin.setHero}
                </button>
              ) : null}
              <button
                type="button"
                disabled={busy}
                className="min-h-11 rounded-xl border-4 border-zinc-950 bg-red-700 px-3 text-sm font-black text-white"
                onClick={() => void remove(item.id)}
              >
                {dictionary.admin.delete}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
