"use client";

import { useCallback, useEffect, useState } from "react";
import { SuperHubNav } from "@/components/staff/SuperHubNav";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { LOCALE_LABELS, LOCALES, type Locale } from "@/types/i18n";

type Person = {
  id: string;
  email: string;
  displayName: string;
  role: string;
  languagePref: string;
  staffStatus: "PENDING" | "ADMITTED" | "REJECTED";
  organization: string;
  deskKind: string;
};

const ROLES = ["ADMIN", "LANGUAGE_STAFF", "SUPER_ADMIN"] as const;

export default function SuperPeoplePage() {
  const { dictionary } = useLanguage();
  const [items, setItems] = useState<Person[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [formError, setFormError] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [role, setRole] = useState<(typeof ROLES)[number]>("ADMIN");
  const [languagePref, setLanguagePref] = useState<Locale>("en");
  const [deskKind, setDeskKind] = useState("COUNSELOR");

  const load = useCallback(() => {
    setLoading(true);
    setError(false);
    const params = new URLSearchParams({ q, page: String(page), pageSize: "10" });
    void fetch(`/api/super/people?${params}`)
      .then((response) => {
        if (!response.ok) throw new Error("list");
        return response.json() as Promise<{ items: Person[]; total: number }>;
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

  async function addPerson(event: React.FormEvent) {
    event.preventDefault();
    setFormError("");
    const response = await fetch("/api/super/people", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        password,
        displayName,
        role,
        languagePref,
        deskKind,
        staffStatus: "ADMITTED",
      }),
    });
    if (!response.ok) {
      setFormError(dictionary.staff.registerFailed);
      return;
    }
    setEmail("");
    setPassword("");
    setDisplayName("");
    load();
  }

  async function setStatus(id: string, staffStatus: Person["staffStatus"]) {
    setFormError("");
    const response = await fetch("/api/staff/members", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, staffStatus }),
    });
    if (!response.ok) {
      setFormError(dictionary.common.error);
      return;
    }
    load();
  }

  async function remove(id: string) {
    if (!window.confirm(dictionary.super.confirmRemove)) return;
    const response = await fetch(`/api/super/people?id=${id}`, { method: "DELETE" });
    if (!response.ok) {
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      setFormError(data.error ?? dictionary.super.cannotRemoveLastSuper);
      return;
    }
    load();
  }

  const pages = Math.max(1, Math.ceil(total / 10));
  const statusLabel = {
    PENDING: dictionary.staff.pending,
    ADMITTED: dictionary.staff.admitted,
    REJECTED: dictionary.staff.rejected,
  };
  const roleLabel = (role: string) => {
    if (role === "WORKER") return dictionary.staff.userAccount;
    if (role === "LANGUAGE_STAFF") return dictionary.staff.registeredStaff;
    if (role === "ADMIN") return dictionary.staff.administrators;
    if (role === "SUPER_ADMIN") return dictionary.staff.superAdmin;
    return role;
  };

  return (
    <div className="space-y-4">
      <SuperHubNav />
      <h1 className="text-3xl font-black">{dictionary.super.people}</h1>
      <p className="font-semibold">{dictionary.super.peopleHint}</p>
      <form onSubmit={(event) => void addPerson(event)} className="space-y-2 rounded-2xl border-4 border-zinc-950 bg-white p-3">
        <p className="font-black">{dictionary.super.addPerson}</p>
        <input
          value={displayName}
          onChange={(event) => setDisplayName(event.target.value)}
          placeholder={dictionary.staff.displayName}
          required
          className="min-h-12 w-full rounded-xl border-4 border-zinc-950 px-3 font-semibold"
        />
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder={dictionary.staff.email}
          required
          className="min-h-12 w-full rounded-xl border-4 border-zinc-950 px-3 font-semibold"
        />
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder={dictionary.staff.password}
          required
          minLength={4}
          className="min-h-12 w-full rounded-xl border-4 border-zinc-950 px-3 font-semibold"
        />
        <select
          value={role}
          onChange={(event) => setRole(event.target.value as (typeof ROLES)[number])}
          className="min-h-12 w-full rounded-xl border-4 border-zinc-950 px-3 font-black"
        >
          {ROLES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <select
          value={languagePref}
          onChange={(event) => setLanguagePref(event.target.value as Locale)}
          className="min-h-12 w-full rounded-xl border-4 border-zinc-950 px-3 font-black"
        >
          {LOCALES.map((locale) => (
            <option key={locale} value={locale}>
              {LOCALE_LABELS[locale]}
            </option>
          ))}
        </select>
        <select
          value={deskKind}
          onChange={(event) => setDeskKind(event.target.value)}
          className="min-h-12 w-full rounded-xl border-4 border-zinc-950 px-3 font-black"
        >
          <option value="COUNSELOR">COUNSELOR</option>
          <option value="MEDICAL">MEDICAL</option>
          <option value="LEGAL">LEGAL</option>
        </select>
        {formError ? <p className="font-black text-red-700">{formError}</p> : null}
        <button type="submit" className="min-h-12 w-full rounded-xl border-4 border-zinc-950 bg-emerald-800 font-black text-white">
          {dictionary.super.addPerson}
        </button>
      </form>
      <input
        value={q}
        onChange={(event) => {
          setPage(1);
          setQ(event.target.value);
        }}
        placeholder={dictionary.common.search}
        className="min-h-12 w-full rounded-xl border-4 border-zinc-950 px-3 font-semibold"
      />
      {loading ? <CardSkeleton /> : null}
      {error ? <ErrorState message={dictionary.common.error} onRetry={load} /> : null}
      {!loading && !error && items.length === 0 ? <EmptyState title={dictionary.staff.queueEmpty} /> : null}
      <ul className="space-y-2">
        {items.map((member) => (
          <li
            key={member.id}
            className={`rounded-xl border-4 border-zinc-950 p-3 ${
              member.staffStatus === "PENDING" ? "bg-amber-200" : "bg-white"
            }`}
          >
            <p className="font-black break-all">{member.displayName || member.email}</p>
            <p className="text-sm font-bold break-all">{member.email}</p>
            <p className="text-sm font-bold">
              {roleLabel(member.role)} · {statusLabel[member.staffStatus]} ·{" "}
              {member.languagePref in LOCALE_LABELS
                ? LOCALE_LABELS[member.languagePref as Locale]
                : member.languagePref}
            </p>
            {member.organization ? <p className="text-sm font-semibold">{member.organization}</p> : null}
            <div className="mt-2 flex flex-wrap gap-2">
              {member.role !== "SUPER_ADMIN" ? (
                <>
                  <button
                    type="button"
                    onClick={() => void setStatus(member.id, "ADMITTED")}
                    className="min-h-11 rounded-lg border-4 border-zinc-950 bg-emerald-800 px-3 text-sm font-black text-white"
                  >
                    {dictionary.staff.admit}
                  </button>
                  <button
                    type="button"
                    onClick={() => void setStatus(member.id, "REJECTED")}
                    className="min-h-11 rounded-lg border-4 border-zinc-950 bg-red-700 px-3 text-sm font-black text-white"
                  >
                    {dictionary.staff.reject}
                  </button>
                </>
              ) : null}
              <button
                type="button"
                onClick={() => void remove(member.id)}
                className="min-h-11 rounded-lg border-4 border-zinc-950 bg-zinc-950 px-3 text-sm font-black text-amber-300"
              >
                {dictionary.super.removePerson}
              </button>
            </div>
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
