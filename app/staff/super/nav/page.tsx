"use client";

import { useCallback, useEffect, useState } from "react";
import { SuperHubNav } from "@/components/staff/SuperHubNav";
import { useLanguage } from "@/components/providers/LanguageProvider";
import {
  NAV_ACTIONS,
  NAV_GROUP_IDS,
  NAV_LINK_KINDS,
  type NavMenuItemRecord,
} from "@/lib/org-nav";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/ErrorState";

const emptyItem = (): Omit<NavMenuItemRecord, "id"> => ({
  groupId: "news",
  label: "",
  kind: "INTERNAL",
  target: "/",
  sortOrder: 50,
  enabled: true,
});

export default function SuperNavMenuPage() {
  const { dictionary } = useLanguage();
  const [items, setItems] = useState<NavMenuItemRecord[]>([]);
  const [draft, setDraft] = useState(emptyItem());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setError(false);
    void fetch("/api/super/nav-menu")
      .then((response) => {
        if (!response.ok) throw new Error("list");
        return response.json() as Promise<{ items: NavMenuItemRecord[] }>;
      })
      .then((data) => setItems(data.items ?? []))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function update(id: string, patch: Partial<NavMenuItemRecord>) {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }

  async function save(item: NavMenuItemRecord) {
    await fetch("/api/super/nav-menu", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item),
    });
    load();
  }

  async function create() {
    if (!draft.label.trim() || !draft.target.trim()) return;
    await fetch("/api/super/nav-menu", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    setDraft(emptyItem());
    load();
  }

  async function remove(id: string) {
    await fetch("/api/super/nav-menu", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    load();
  }

  const kindLabel = (kind: string) => {
    if (kind === "INTERNAL") return dictionary.super.internalLink;
    if (kind === "EXTERNAL") return dictionary.super.externalLink;
    if (kind === "ACTION") return dictionary.super.actionLink;
    return dictionary.super.documentLink;
  };

  return (
    <div className="space-y-4">
      <SuperHubNav />
      <h1 className="text-3xl font-black">{dictionary.super.navMenu}</h1>
      <p className="font-semibold">{dictionary.super.navMenuHint}</p>
      {loading ? <CardSkeleton /> : null}
      {error ? <ErrorState message={dictionary.common.error} onRetry={load} /> : null}

      <form
        className="space-y-2 rounded-2xl border-4 border-zinc-950 bg-amber-200 p-3"
        onSubmit={(event) => {
          event.preventDefault();
          void create();
        }}
      >
        <p className="font-black">{dictionary.super.addLink}</p>
        <ItemFields
          item={draft}
          onChange={(patch) => setDraft((current) => ({ ...current, ...patch }))}
          dictionary={dictionary}
          kindLabel={kindLabel}
        />
        <button
          type="submit"
          className="min-h-12 w-full rounded-xl border-4 border-zinc-950 bg-zinc-950 font-black text-amber-300"
        >
          {dictionary.super.addLink}
        </button>
      </form>

      {NAV_GROUP_IDS.map((groupId) => (
        <section key={groupId} className="space-y-3">
          <h2 className="text-xl font-black">
            {groupId === "about"
              ? dictionary.org.about
              : groupId === "news"
                ? dictionary.org.news
                : groupId === "services"
                  ? dictionary.org.services
                  : groupId === "international"
                    ? dictionary.org.international
                    : dictionary.org.support}
          </h2>
          {items
            .filter((item) => item.groupId === groupId)
            .map((item) => (
              <div key={item.id} className="space-y-2 rounded-2xl border-4 border-zinc-950 bg-white p-3">
                <ItemFields
                  item={item}
                  onChange={(patch) => update(item.id, patch)}
                  dictionary={dictionary}
                  kindLabel={kindLabel}
                />
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => void save(item)}
                    className="min-h-12 rounded-xl border-4 border-zinc-950 bg-zinc-950 font-black text-amber-300"
                  >
                    {dictionary.admin.save}
                  </button>
                  <button
                    type="button"
                    onClick={() => void remove(item.id)}
                    className="min-h-12 rounded-xl border-4 border-zinc-950 bg-red-600 font-black text-white"
                  >
                    {dictionary.admin.delete}
                  </button>
                </div>
              </div>
            ))}
        </section>
      ))}
      <p className="text-sm font-semibold">
        {dictionary.super.actionLink}: {NAV_ACTIONS.map((item) => item.id).join(", ")}
      </p>
    </div>
  );
}

function ItemFields({
  item,
  onChange,
  dictionary,
  kindLabel,
}: {
  item: Omit<NavMenuItemRecord, "id"> & { id?: string };
  onChange: (patch: Partial<NavMenuItemRecord>) => void;
  dictionary: ReturnType<typeof useLanguage>["dictionary"];
  kindLabel: (kind: string) => string;
}) {
  return (
    <>
      <label className="flex min-h-12 items-center gap-2 font-black">
        <input
          type="checkbox"
          className="size-6"
          checked={item.enabled}
          onChange={(event) => onChange({ enabled: event.target.checked })}
        />
        {item.enabled ? dictionary.super.enabled : dictionary.super.disabled}
      </label>
      <select
        value={item.groupId}
        onChange={(event) => onChange({ groupId: event.target.value as NavMenuItemRecord["groupId"] })}
        className="min-h-12 w-full rounded-xl border-4 border-zinc-950 px-3 font-semibold"
        aria-label={dictionary.super.navMenu}
      >
        {NAV_GROUP_IDS.map((id) => (
          <option key={id} value={id}>
            {id}
          </option>
        ))}
      </select>
      <input
        value={item.label}
        onChange={(event) => onChange({ label: event.target.value })}
        placeholder={dictionary.super.labelOverride}
        className="min-h-12 w-full rounded-xl border-4 border-zinc-950 px-3 font-semibold"
      />
      <select
        value={item.kind}
        onChange={(event) => onChange({ kind: event.target.value as NavMenuItemRecord["kind"] })}
        className="min-h-12 w-full rounded-xl border-4 border-zinc-950 px-3 font-semibold"
        aria-label={dictionary.super.linkKind}
      >
        {NAV_LINK_KINDS.map((kind) => (
          <option key={kind} value={kind}>
            {kindLabel(kind)}
          </option>
        ))}
      </select>
      {item.kind === "ACTION" ? (
        <select
          value={item.target}
          onChange={(event) => onChange({ target: event.target.value })}
          className="min-h-12 w-full rounded-xl border-4 border-zinc-950 px-3 font-semibold"
          aria-label={dictionary.super.linkTarget}
        >
          {NAV_ACTIONS.map((action) => (
            <option key={action.id} value={action.id}>
              {action.id}
            </option>
          ))}
        </select>
      ) : (
        <input
          value={item.target}
          onChange={(event) => onChange({ target: event.target.value })}
          placeholder={
            item.kind === "INTERNAL"
              ? "/news#stories"
              : item.kind === "EXTERNAL"
                ? "https://"
                : "/api/media/… or PDF URL"
          }
          className="min-h-12 w-full rounded-xl border-4 border-zinc-950 px-3 font-semibold"
        />
      )}
      <input
        type="number"
        value={item.sortOrder}
        onChange={(event) => onChange({ sortOrder: Number(event.target.value) })}
        className="min-h-12 w-full rounded-xl border-4 border-zinc-950 px-3 font-semibold"
        aria-label={dictionary.super.destination}
      />
    </>
  );
}
