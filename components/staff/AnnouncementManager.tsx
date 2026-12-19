"use client";

import Link from "next/link";
import { Save } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { ItemIconActions } from "@/components/staff/ItemIconActions";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { MediaFileInput } from "@/components/ui/MediaFileInput";
import { iconHoverClass } from "@/lib/icon-hover";
import { selectSavedNews } from "@/lib/news-order";
import { LOCALES } from "@/types/i18n";
import type { AnnouncementRecord } from "@/types/support";

export function AnnouncementManager({ allowHero }: { allowHero: boolean }) {
  const { dictionary } = useLanguage();
  const [items, setItems] = useState<AnnouncementRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [language, setLanguage] = useState("all");
  const [published, setPublished] = useState(true);
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [mediaKind, setMediaKind] = useState<"image" | "video" | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(false);
    void fetch("/api/super/announcements", { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("list");
        return response.json() as Promise<{ items: AnnouncementRecord[] }>;
      })
      .then((data) => setItems(selectSavedNews(data.items ?? [])))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  function resetForm() {
    setEditing(null);
    setTitle("");
    setBody("");
    setLanguage("all");
    setPublished(true);
    setMediaUrl(null);
    setMediaKind(null);
  }

  function fillForm(item: AnnouncementRecord) {
    setEditing(item.id);
    setTitle(item.title);
    setBody(item.body);
    setLanguage(item.language);
    setPublished(item.published);
    setMediaUrl(item.mediaUrl);
    setMediaKind(item.mediaKind);
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      const data = new FormData();
      data.set("file", file);
      const response = await fetch("/api/super/media", { method: "POST", body: data });
      const result = (await response.json().catch(() => null)) as
        | { url?: string; kind?: "image" | "video" | "doc"; error?: string }
        | null;
      if (!response.ok) {
        setUploadError(result?.error || dictionary.common.error);
        return;
      }
      if (result?.url && (result.kind === "image" || result.kind === "video")) {
        setMediaUrl(result.url);
        setMediaKind(result.kind);
        return;
      }
      setUploadError(result?.error || dictionary.common.error);
    } finally {
      setUploading(false);
    }
  }

  async function save() {
    setSaveError(null);
    const payload = { title, body, language, published, mediaUrl, mediaKind };
    const response = await fetch("/api/super/announcements", {
      method: editing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing ? { ...payload, id: editing } : payload),
    });
    const result = (await response.json().catch(() => null)) as { error?: string; item?: AnnouncementRecord | null } | null;
    if (!response.ok || !result || ("item" in result && result.item === null)) {
      setSaveError(result?.error || dictionary.common.error);
      return;
    }
    resetForm();
    load();
  }

  async function remove(id: string) {
    await fetch(`/api/super/announcements?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (editing === id) resetForm();
    load();
  }

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-black">{allowHero ? dictionary.super.announcements : dictionary.admin.news}</h1>
      {allowHero ? (
        <Link
          href="/staff/super/hero-preview"
          className="inline-flex min-h-11 items-center rounded-xl border-4 border-zinc-950 bg-amber-300 px-3 text-sm font-black"
        >
          {dictionary.admin.setHero}
        </Link>
      ) : null}
      <form
        className="space-y-2 rounded-2xl border-4 border-zinc-950 bg-white p-3"
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
      >
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder={dictionary.admin.title}
          required
          className="min-h-12 w-full rounded-xl border-4 border-zinc-950 px-3 font-semibold"
        />
        <textarea
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder={dictionary.super.body}
          required
          rows={4}
          className="w-full rounded-xl border-4 border-zinc-950 px-3 py-2 font-semibold"
        />
        <div className="flex flex-wrap gap-2">
          <select
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
            className="min-h-12 rounded-xl border-4 border-zinc-950 px-3 font-black"
          >
            <option value="all">{dictionary.super.languageAll}</option>
            {LOCALES.map((locale) => (
              <option key={locale} value={locale}>
                {locale}
              </option>
            ))}
          </select>
          <label className="block min-w-0 flex-1 rounded-xl border-4 border-zinc-950 bg-white px-3 py-2 font-black">
            <span>{dictionary.super.uploadMedia}</span>
            <MediaFileInput disabled={uploading} onFile={(file) => void onFile(file)} />
            <span className="mt-1 block text-xs font-semibold">{dictionary.super.mediaHint}</span>
          </label>
          <label className="flex min-h-12 items-center gap-2 rounded-xl border-4 border-zinc-950 bg-amber-300 px-3 font-black">
            <input
              type="checkbox"
              checked={published}
              onChange={(event) => setPublished(event.target.checked)}
            />
            {published ? dictionary.super.published : dictionary.super.unpublished}
          </label>
        </div>
        {mediaUrl ? (
          <div className="space-y-2">
            {mediaKind === "video" ? (
              <video src={mediaUrl} className="max-h-48 w-full rounded-xl border-4 border-zinc-950 bg-zinc-950" controls muted />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={mediaUrl} alt="" className="max-h-48 w-full rounded-xl border-4 border-zinc-950 object-cover" />
            )}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="min-h-11 rounded-xl border-4 border-zinc-950 px-3 text-sm font-black"
                onClick={() => {
                  setMediaUrl(null);
                  setMediaKind(null);
                }}
              >
                {dictionary.super.removeMedia}
              </button>
              {allowHero ? (
                <button
                  type="button"
                  className="min-h-11 rounded-xl border-4 border-zinc-950 bg-amber-300 px-3 text-sm font-black"
                  onClick={() => {
                    void fetch("/api/admin/hero", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ mediaUrl, mediaKind }),
                    });
                  }}
                >
                  {dictionary.admin.setHero}
                </button>
              ) : null}
            </div>
          </div>
        ) : null}
        {uploading ? <p className="font-black">{dictionary.common.loading}</p> : null}
        {uploadError ? <ErrorState message={uploadError} /> : null}
        {saveError ? <ErrorState message={saveError} /> : null}
        <div className="flex gap-2">
          <button
            type="submit"
            className={`inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border-4 border-zinc-950 bg-zinc-950 font-black text-amber-300 ${iconHoverClass}`}
          >
            <Save className="size-5" strokeWidth={2.5} aria-hidden />
            {editing ? dictionary.admin.save : dictionary.admin.add}
          </button>
          {editing ? (
            <button type="button" onClick={resetForm} className="min-h-12 rounded-xl border-4 border-zinc-950 px-4 font-black">
              {dictionary.nav.close}
            </button>
          ) : null}
        </div>
      </form>
      {loading ? <CardSkeleton /> : null}
      {error ? <ErrorState message={dictionary.common.error} onRetry={load} /> : null}
      {!loading && !error && items.length === 0 ? <EmptyState title={dictionary.common.noResults} /> : null}
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item.id} data-news-item={item.id} className="rounded-xl border-4 border-zinc-950 bg-white p-3">
            <p className="font-black">{item.title}</p>
            <p className="text-sm font-semibold">{item.body}</p>
            {item.mediaUrl ? (
              item.mediaKind === "video" ? (
                <video src={item.mediaUrl} className="mt-2 max-h-32 w-full rounded-lg border-2 border-zinc-950" muted />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.mediaUrl} alt="" className="mt-2 max-h-32 w-full rounded-lg border-2 border-zinc-950 object-cover" />
              )
            ) : null}
            <p className="mt-1 text-sm font-bold">
              {item.language} · {item.published ? dictionary.super.published : dictionary.super.unpublished} ·{" "}
              {new Date(item.createdAt).toLocaleString()}
            </p>
            <ItemIconActions
              editLabel={dictionary.admin.edit}
              deleteLabel={dictionary.admin.delete}
              onEdit={() => fillForm(item)}
              onDelete={() => void remove(item.id)}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
