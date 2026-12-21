"use client";

import { useCallback, useEffect, useState } from "react";
import { SuperHubNav } from "@/components/staff/SuperHubNav";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { admissionRowClass, canAdmitApplication, STAFF_STATUSES, type StaffStatusName } from "@/lib/staff-roles";
import { LOCALE_LABELS, LOCALES, type Locale } from "@/types/i18n";

type Person = {
  id: string;
  email: string;
  displayName: string;
  role: string;
  languagePref: string;
  staffStatus: StaffStatusName;
  organization: string;
  deskKind: string;
};

type Group = { items: Person[]; total: number };

const ROLES = ["ADMIN", "LANGUAGE_STAFF", "SUPER_ADMIN"] as const;
const PAGE_SIZE = 8;
const EMPTY_GROUPS: Record<StaffStatusName, Group> = {
  PENDING: { items: [], total: 0 },
  ADMITTED: { items: [], total: 0 },
  REJECTED: { items: [], total: 0 },
};

export default function SuperPeoplePage() {
  const { dictionary } = useLanguage();
  const [groups, setGroups] = useState(EMPTY_GROUPS);
  const [pages, setPages] = useState<Record<StaffStatusName, number>>({
    PENDING: 1,
    ADMITTED: 1,
    REJECTED: 1,
  });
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
    void Promise.all(
      STAFF_STATUSES.map(async (staffStatus) => {
        const params = new URLSearchParams({
          q,
          page: String(pages[staffStatus]),
          pageSize: String(PAGE_SIZE),
          staffStatus,
        });
        const response = await fetch(`/api/super/people?${params}`);
        if (!response.ok) throw new Error("list");
        const data = (await response.json()) as { items: Person[]; total: number };
        return [staffStatus, { items: data.items, total: data.total }] as const;
      }),
    )
      .then((entries) => {
        setGroups(Object.fromEntries(entries) as Record<StaffStatusName, Group>);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [pages, q]);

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

  const statusLabel = {
    PENDING: dictionary.staff.pending,
    ADMITTED: dictionary.staff.admitted,
    REJECTED: dictionary.staff.rejected,
  };
  const roleLabel = (value: string) => {
    if (value === "WORKER") return dictionary.staff.userAccount;
    if (value === "LANGUAGE_STAFF") return dictionary.staff.registeredStaff;
    if (value === "ADMIN") return dictionary.staff.administrators;
    if (value === "SUPER_ADMIN") return dictionary.staff.superAdmin;
    return value;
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
          setPages({ PENDING: 1, ADMITTED: 1, REJECTED: 1 });
          setQ(event.target.value);
        }}
        placeholder={dictionary.common.search}
        className="min-h-12 w-full rounded-xl border-4 border-zinc-950 px-3 font-semibold"
      />
      {loading ? <CardSkeleton /> : null}
      {error ? <ErrorState message={dictionary.common.error} onRetry={load} /> : null}
      {STAFF_STATUSES.map((staffStatus) => {
        const group = groups[staffStatus];
        const pageCount = Math.max(1, Math.ceil(group.total / PAGE_SIZE));
        return (
          <section key={staffStatus} className="space-y-2">
            <h2 className="text-2xl font-black">
              {statusLabel[staffStatus]} ({group.total})
            </h2>
            {!loading && !error && group.items.length === 0 ? (
              <EmptyState title={dictionary.staff.queueEmpty} />
            ) : null}
            <ul className="space-y-2">
              {group.items.map((member) => (
                <li
                  key={member.id}
                  className={`rounded-xl border-4 border-zinc-950 p-3 ${admissionRowClass(member.staffStatus)}`}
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
                        {canAdmitApplication(member.staffStatus) ? (
                          <button
                            type="button"
                            onClick={() => void setStatus(member.id, "ADMITTED")}
                            className="min-h-11 rounded-lg border-4 border-zinc-950 bg-emerald-800 px-3 text-sm font-black text-white"
                          >
                            {dictionary.staff.admit}
                          </button>
                        ) : null}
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
                disabled={pages[staffStatus] <= 1}
                onClick={() =>
                  setPages((value) => ({ ...value, [staffStatus]: value[staffStatus] - 1 }))
                }
                className="min-h-12 flex-1 rounded-xl border-4 border-zinc-950 font-black disabled:opacity-40"
              >
                {dictionary.admin.prev}
              </button>
              <button
                type="button"
                disabled={pages[staffStatus] >= pageCount}
                onClick={() =>
                  setPages((value) => ({ ...value, [staffStatus]: value[staffStatus] + 1 }))
                }
                className="min-h-12 flex-1 rounded-xl border-4 border-zinc-950 font-black disabled:opacity-40"
              >
                {dictionary.admin.next}
              </button>
            </div>
          </section>
        );
      })}
    </div>
  );
}
