"use client";

import { useCallback, useEffect, useState } from "react";
import { SuperHubNav } from "@/components/staff/SuperHubNav";
import { ItemIconActions } from "@/components/staff/ItemIconActions";
import { useLanguage } from "@/components/providers/LanguageProvider";
import type { ClinicRecord, GuideRecord } from "@/types/catalog";
import type { CommunityEvent, CommunityGroup } from "@/types/support";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { MediaFileInput } from "@/components/ui/MediaFileInput";

type Tab = "clinics" | "guides" | "community";

export default function SuperContentPage() {
  const { dictionary } = useLanguage();
  const [tab, setTab] = useState<Tab>("clinics");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [clinics, setClinics] = useState<ClinicRecord[]>([]);
  const [guides, setGuides] = useState<GuideRecord[]>([]);
  const [groups, setGroups] = useState<CommunityGroup[]>([]);
  const [events, setEvents] = useState<CommunityEvent[]>([]);

  const [clinicForm, setClinicForm] = useState({
    name: "",
    address: "",
    phone: "",
    languagesSupported: "zh-TW,en",
    hasInterpreter: true,
  });
  const [clinicEdit, setClinicEdit] = useState<string | null>(null);
  const [guideForm, setGuideForm] = useState({
    category: "HEALTH" as GuideRecord["category"],
    language: "en",
    title: "",
    content: "",
  });
  const [guideEdit, setGuideEdit] = useState<string | null>(null);
  const [groupForm, setGroupForm] = useState({
    name: "",
    city: "",
    interest: "",
    memberCount: 0,
    vettedBy: "",
  });
  const [groupEdit, setGroupEdit] = useState<string | null>(null);
  const [eventForm, setEventForm] = useState({
    title: "",
    when: "",
    city: "",
    host: "",
    spots: 0,
  });
  const [eventEdit, setEventEdit] = useState<string | null>(null);
  const [eventMediaUrl, setEventMediaUrl] = useState<string | null>(null);
  const [eventMediaKind, setEventMediaKind] = useState<"image" | "video" | null>(null);
  const [eventUploading, setEventUploading] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setError(false);
    void Promise.all([
      fetch("/api/admin/clinics?page=1&pageSize=50").then((response) => {
        if (!response.ok) throw new Error("clinics");
        return response.json() as Promise<{ items: ClinicRecord[] }>;
      }),
      fetch("/api/admin/guides?page=1&pageSize=50").then((response) => {
        if (!response.ok) throw new Error("guides");
        return response.json() as Promise<{ items: GuideRecord[] }>;
      }),
      fetch("/api/super/community").then((response) => {
        if (!response.ok) throw new Error("community");
        return response.json() as Promise<{ groups: CommunityGroup[]; events: CommunityEvent[] }>;
      }),
    ])
      .then(([clinicData, guideData, communityData]) => {
        setClinics(clinicData.items ?? []);
        setGuides(guideData.items ?? []);
        setGroups(communityData.groups ?? []);
        setEvents(communityData.events ?? []);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  async function saveClinic(event: React.FormEvent) {
    event.preventDefault();
    const payload = {
      ...clinicForm,
      languagesSupported: clinicForm.languagesSupported.split(",").map((item) => item.trim()).filter(Boolean),
    };
    await fetch("/api/admin/clinics", {
      method: clinicEdit ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(clinicEdit ? { ...payload, id: clinicEdit } : payload),
    });
    setClinicEdit(null);
    setClinicForm({ name: "", address: "", phone: "", languagesSupported: "zh-TW,en", hasInterpreter: true });
    load();
  }

  async function saveGuide(event: React.FormEvent) {
    event.preventDefault();
    await fetch("/api/admin/guides", {
      method: guideEdit ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(guideEdit ? { ...guideForm, id: guideEdit } : guideForm),
    });
    setGuideEdit(null);
    setGuideForm({ category: "HEALTH", language: "en", title: "", content: "" });
    load();
  }

  async function saveGroup(event: React.FormEvent) {
    event.preventDefault();
    const url = groupEdit ? `/api/super/community?kind=group&id=${groupEdit}` : "/api/super/community?kind=group";
    await fetch(url, {
      method: groupEdit ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(groupForm),
    });
    setGroupEdit(null);
    setGroupForm({ name: "", city: "", interest: "", memberCount: 0, vettedBy: "" });
    load();
  }

  async function onEventFile(file: File | undefined) {
    if (!file) return;
    setEventUploading(true);
    try {
      const data = new FormData();
      data.set("file", file);
      const response = await fetch("/api/super/media", { method: "POST", body: data });
      const result = (await response.json().catch(() => null)) as
        | { url?: string; kind?: "image" | "video" | "doc"; error?: string }
        | null;
      if (response.ok && result?.url && (result.kind === "image" || result.kind === "video")) {
        setEventMediaUrl(result.url);
        setEventMediaKind(result.kind);
      }
    } finally {
      setEventUploading(false);
    }
  }

  async function saveEvent(event: React.FormEvent) {
    event.preventDefault();
    const url = eventEdit ? `/api/super/community?kind=event&id=${eventEdit}` : "/api/super/community?kind=event";
    await fetch(url, {
      method: eventEdit ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...eventForm, mediaUrl: eventMediaUrl, mediaKind: eventMediaKind }),
    });
    setEventEdit(null);
    setEventForm({ title: "", when: "", city: "", host: "", spots: 0 });
    setEventMediaUrl(null);
    setEventMediaKind(null);
    load();
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: "clinics", label: dictionary.super.clinics },
    { id: "guides", label: dictionary.super.guides },
    { id: "community", label: dictionary.super.community },
  ];

  return (
    <div className="space-y-4">
      <SuperHubNav />
      <h1 className="text-3xl font-black">{dictionary.super.content}</h1>
      <p className="font-semibold">{dictionary.super.contentHint}</p>
      <div className="flex flex-wrap gap-2">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`min-h-12 rounded-xl border-4 border-zinc-950 px-3 font-black ${
              tab === item.id ? "bg-zinc-950 text-amber-300" : "bg-white"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
      {loading ? <CardSkeleton /> : null}
      {error ? <ErrorState message={dictionary.common.error} onRetry={load} /> : null}

      {tab === "clinics" ? (
        <section className="space-y-3">
          <form onSubmit={(event) => void saveClinic(event)} className="space-y-2 rounded-2xl border-4 border-zinc-950 bg-white p-3">
            <input value={clinicForm.name} onChange={(event) => setClinicForm({ ...clinicForm, name: event.target.value })} placeholder={dictionary.admin.name} required className="min-h-12 w-full rounded-xl border-4 border-zinc-950 px-3 font-semibold" />
            <input value={clinicForm.address} onChange={(event) => setClinicForm({ ...clinicForm, address: event.target.value })} placeholder={dictionary.admin.address} required className="min-h-12 w-full rounded-xl border-4 border-zinc-950 px-3 font-semibold" />
            <input value={clinicForm.phone} onChange={(event) => setClinicForm({ ...clinicForm, phone: event.target.value })} placeholder={dictionary.admin.phone} required className="min-h-12 w-full rounded-xl border-4 border-zinc-950 px-3 font-semibold" />
            <input value={clinicForm.languagesSupported} onChange={(event) => setClinicForm({ ...clinicForm, languagesSupported: event.target.value })} className="min-h-12 w-full rounded-xl border-4 border-zinc-950 px-3 font-semibold" />
            <label className="flex min-h-12 items-center gap-2 font-black">
              <input type="checkbox" className="size-6" checked={clinicForm.hasInterpreter} onChange={(event) => setClinicForm({ ...clinicForm, hasInterpreter: event.target.checked })} />
              {dictionary.health.hasInterpreter}
            </label>
            <button type="submit" className="min-h-12 w-full rounded-xl border-4 border-zinc-950 bg-amber-300 font-black">
              {clinicEdit ? dictionary.admin.save : dictionary.admin.add}
            </button>
          </form>
          {!loading && clinics.length === 0 ? <EmptyState title={dictionary.common.noResults} /> : null}
          <ul className="space-y-2">
            {clinics.map((item) => (
              <li key={item.id} className="rounded-xl border-4 border-zinc-950 bg-white p-3">
                <p className="font-black">{item.name}</p>
                <p className="text-sm font-semibold">{item.address}</p>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    className="min-h-11 rounded-lg border-4 border-zinc-950 px-3 text-sm font-black"
                    onClick={() => {
                      setClinicEdit(item.id);
                      setClinicForm({
                        name: item.name,
                        address: item.address,
                        phone: item.phone,
                        languagesSupported: item.languagesSupported.join(","),
                        hasInterpreter: item.hasInterpreter,
                      });
                    }}
                  >
                    {dictionary.admin.edit}
                  </button>
                  <button
                    type="button"
                    className="min-h-11 rounded-lg border-4 border-zinc-950 bg-red-700 px-3 text-sm font-black text-white"
                    onClick={() => void fetch(`/api/admin/clinics?id=${item.id}`, { method: "DELETE" }).then(load)}
                  >
                    {dictionary.admin.delete}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {tab === "guides" ? (
        <section className="space-y-3">
          <form onSubmit={(event) => void saveGuide(event)} className="space-y-2 rounded-2xl border-4 border-zinc-950 bg-white p-3">
            <select
              value={guideForm.category}
              onChange={(event) => setGuideForm({ ...guideForm, category: event.target.value as GuideRecord["category"] })}
              className="min-h-12 w-full rounded-xl border-4 border-zinc-950 px-3 font-black"
            >
              <option value="HEALTH">HEALTH</option>
              <option value="SAFETY">SAFETY</option>
              <option value="HOME_COUNTRY">HOME_COUNTRY</option>
            </select>
            <input value={guideForm.language} onChange={(event) => setGuideForm({ ...guideForm, language: event.target.value })} className="min-h-12 w-full rounded-xl border-4 border-zinc-950 px-3 font-semibold" />
            <input value={guideForm.title} onChange={(event) => setGuideForm({ ...guideForm, title: event.target.value })} placeholder={dictionary.admin.title} required className="min-h-12 w-full rounded-xl border-4 border-zinc-950 px-3 font-semibold" />
            <textarea value={guideForm.content} onChange={(event) => setGuideForm({ ...guideForm, content: event.target.value })} required className="min-h-28 w-full rounded-xl border-4 border-zinc-950 px-3 py-2 font-semibold" />
            <button type="submit" className="min-h-12 w-full rounded-xl border-4 border-zinc-950 bg-amber-300 font-black">
              {guideEdit ? dictionary.admin.save : dictionary.admin.add}
            </button>
          </form>
          <ul className="space-y-2">
            {guides.map((item) => (
              <li key={item.id} className="rounded-xl border-4 border-zinc-950 bg-white p-3">
                <p className="font-black">
                  {item.category} · {item.language} · {item.title}
                </p>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    className="min-h-11 rounded-lg border-4 border-zinc-950 px-3 text-sm font-black"
                    onClick={() => {
                      setGuideEdit(item.id);
                      setGuideForm({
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
                    className="min-h-11 rounded-lg border-4 border-zinc-950 bg-red-700 px-3 text-sm font-black text-white"
                    onClick={() => void fetch(`/api/admin/guides?id=${item.id}`, { method: "DELETE" }).then(load)}
                  >
                    {dictionary.admin.delete}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {tab === "community" ? (
        <section className="space-y-4">
          <h2 className="text-xl font-black">{dictionary.super.groups}</h2>
          <form onSubmit={(event) => void saveGroup(event)} className="space-y-2 rounded-2xl border-4 border-zinc-950 bg-white p-3">
            <input value={groupForm.name} onChange={(event) => setGroupForm({ ...groupForm, name: event.target.value })} placeholder={dictionary.admin.name} required className="min-h-12 w-full rounded-xl border-4 border-zinc-950 px-3 font-semibold" />
            <input value={groupForm.city} onChange={(event) => setGroupForm({ ...groupForm, city: event.target.value })} placeholder={dictionary.super.city} required className="min-h-12 w-full rounded-xl border-4 border-zinc-950 px-3 font-semibold" />
            <input value={groupForm.interest} onChange={(event) => setGroupForm({ ...groupForm, interest: event.target.value })} placeholder={dictionary.super.interest} required className="min-h-12 w-full rounded-xl border-4 border-zinc-950 px-3 font-semibold" />
            <input type="number" value={groupForm.memberCount} onChange={(event) => setGroupForm({ ...groupForm, memberCount: Number(event.target.value) })} className="min-h-12 w-full rounded-xl border-4 border-zinc-950 px-3 font-semibold" />
            <input value={groupForm.vettedBy} onChange={(event) => setGroupForm({ ...groupForm, vettedBy: event.target.value })} placeholder={dictionary.super.vettedBy} required className="min-h-12 w-full rounded-xl border-4 border-zinc-950 px-3 font-semibold" />
            <button type="submit" className="min-h-12 w-full rounded-xl border-4 border-zinc-950 bg-amber-300 font-black">
              {groupEdit ? dictionary.admin.save : dictionary.admin.add}
            </button>
          </form>
          <ul className="space-y-2">
            {groups.map((item) => (
              <li key={item.id} className="rounded-xl border-4 border-zinc-950 bg-white p-3">
                <p className="font-black">{item.name}</p>
                <p className="text-sm font-semibold">
                  {item.city} · {item.interest}
                </p>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    className="min-h-11 rounded-lg border-4 border-zinc-950 px-3 text-sm font-black"
                    onClick={() => {
                      setGroupEdit(item.id);
                      setGroupForm({
                        name: item.name,
                        city: item.city,
                        interest: item.interest,
                        memberCount: item.memberCount,
                        vettedBy: item.vettedBy,
                      });
                    }}
                  >
                    {dictionary.admin.edit}
                  </button>
                  <button
                    type="button"
                    className="min-h-11 rounded-lg border-4 border-zinc-950 bg-red-700 px-3 text-sm font-black text-white"
                    onClick={() => void fetch(`/api/super/community?kind=group&id=${item.id}`, { method: "DELETE" }).then(load)}
                  >
                    {dictionary.admin.delete}
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <h2 className="text-xl font-black">{dictionary.super.events}</h2>
          <form onSubmit={(event) => void saveEvent(event)} className="space-y-2 rounded-2xl border-4 border-zinc-950 bg-white p-3">
            <input value={eventForm.title} onChange={(event) => setEventForm({ ...eventForm, title: event.target.value })} placeholder={dictionary.admin.title} required className="min-h-12 w-full rounded-xl border-4 border-zinc-950 px-3 font-semibold" />
            <input value={eventForm.when} onChange={(event) => setEventForm({ ...eventForm, when: event.target.value })} placeholder={dictionary.super.when} required className="min-h-12 w-full rounded-xl border-4 border-zinc-950 px-3 font-semibold" />
            <input value={eventForm.city} onChange={(event) => setEventForm({ ...eventForm, city: event.target.value })} placeholder={dictionary.super.city} required className="min-h-12 w-full rounded-xl border-4 border-zinc-950 px-3 font-semibold" />
            <input value={eventForm.host} onChange={(event) => setEventForm({ ...eventForm, host: event.target.value })} placeholder={dictionary.super.host} required className="min-h-12 w-full rounded-xl border-4 border-zinc-950 px-3 font-semibold" />
            <input type="number" value={eventForm.spots} onChange={(event) => setEventForm({ ...eventForm, spots: Number(event.target.value) })} className="min-h-12 w-full rounded-xl border-4 border-zinc-950 px-3 font-semibold" />
            <label className="block min-w-0 rounded-xl border-4 border-zinc-950 bg-white px-3 py-2 font-black">
              <span>{dictionary.super.uploadMedia}</span>
              <MediaFileInput disabled={eventUploading} onFile={(file) => void onEventFile(file)} />
            </label>
            {eventMediaUrl ? (
              eventMediaKind === "video" ? (
                <video src={eventMediaUrl} className="max-h-40 w-full rounded-xl border-4 border-zinc-950 bg-zinc-950" controls muted />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={eventMediaUrl} alt="" className="max-h-40 w-full rounded-xl border-4 border-zinc-950 object-cover" />
              )
            ) : null}
            <button type="submit" className="min-h-12 w-full rounded-xl border-4 border-zinc-950 bg-amber-300 font-black">
              {eventEdit ? dictionary.admin.save : dictionary.admin.add}
            </button>
          </form>
          <ul className="space-y-2">
            {events.map((item) => (
              <li key={item.id} data-event-item={item.id} className="rounded-xl border-4 border-zinc-950 bg-white p-3">
                <p className="font-black">{item.title}</p>
                <p className="text-sm font-semibold">
                  {item.when} · {item.city}
                </p>
                {item.mediaUrl && item.mediaKind === "image" ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.mediaUrl} alt="" className="mt-2 max-h-28 w-full rounded-lg border-2 border-zinc-950 object-cover" />
                ) : null}
                <ItemIconActions
                  editLabel={dictionary.admin.edit}
                  deleteLabel={dictionary.admin.delete}
                  onEdit={() => {
                    setEventEdit(item.id);
                    setEventForm({
                      title: item.title,
                      when: item.when,
                      city: item.city,
                      host: item.host,
                      spots: item.spots,
                    });
                    setEventMediaUrl(item.mediaUrl);
                    setEventMediaKind(item.mediaKind);
                  }}
                  onDelete={() =>
                    void fetch(`/api/super/community?kind=event&id=${encodeURIComponent(item.id)}`, {
                      method: "DELETE",
                    }).then(load)
                  }
                />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
