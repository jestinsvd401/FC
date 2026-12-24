"use client";

import { useCallback, useEffect, useState } from "react";
import { KeyRound } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { ErrorState } from "@/components/ui/ErrorState";
import { CardSkeleton } from "@/components/ui/Skeleton";

type ResetRequest = {
  id: string;
  email: string;
  displayName: string;
  role: string;
  createdAt: string;
};

type IssuedSecret =
  | { kind: "password"; email: string; value: string; mailed: boolean }
  | { kind: "reset"; email: string; value: string; mailed: boolean };

export function SuperPasswordResetRequests() {
  const { dictionary, locale } = useLanguage();
  const [items, setItems] = useState<ResetRequest[] | null>(null);
  const [error, setError] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [passwords, setPasswords] = useState<Record<string, string>>({});
  const [issued, setIssued] = useState<IssuedSecret | null>(null);
  const [formError, setFormError] = useState("");

  const load = useCallback(() => {
    setError(false);
    void fetch("/api/super/password-resets", { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("list");
        return response.json() as Promise<{ items?: ResetRequest[] }>;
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

  const roleLabel = (value: string) => {
    if (value === "WORKER") return dictionary.staff.userAccount;
    if (value === "LANGUAGE_STAFF") return dictionary.staff.registeredStaff;
    if (value === "ADMIN") return dictionary.staff.administrators;
    return value;
  };

  async function act(id: string, action: "send-password" | "send-reset") {
    setBusyId(id);
    setFormError("");
    const payload: { id: string; action: typeof action; password?: string } = { id, action };
    if (action === "send-password") {
      const typed = passwords[id]?.trim();
      if (typed) payload.password = typed;
    }
    try {
      const response = await fetch("/api/super/password-resets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json().catch(() => ({}))) as {
        issuedPassword?: string;
        resetUrl?: string;
        emailed?: boolean;
        mailed?: boolean;
        email?: string;
      };
      if (!response.ok) {
        setFormError(dictionary.common.error);
        return;
      }
      const mailed = Boolean(data.mailed);
      if (action === "send-password" && data.issuedPassword && data.email) {
        setIssued({ kind: "password", email: data.email, value: data.issuedPassword, mailed });
      } else if (action === "send-reset" && data.resetUrl && data.email) {
        setIssued({ kind: "reset", email: data.email, value: data.resetUrl, mailed });
      }
      setPasswords((current) => {
        const next = { ...current };
        delete next[id];
        return next;
      });
      load();
    } catch {
      setFormError(dictionary.common.error);
    } finally {
      setBusyId(null);
    }
  }

  if (items === null) return <CardSkeleton />;
  if (error) {
    return <ErrorState message={dictionary.common.error} onRetry={load} />;
  }

  return (
    <section className="space-y-3" data-testid="super-password-resets">
      <h2 className="flex items-center gap-2 text-2xl font-black">
        <KeyRound className="size-7" strokeWidth={2.5} aria-hidden />
        {dictionary.super.resetRequests}
      </h2>
      <p className="font-semibold leading-snug">{dictionary.super.resetRequestsHint}</p>
      {formError ? <ErrorState message={formError} /> : null}
      {issued ? (
        <div className="rounded-2xl border-4 border-zinc-950 bg-amber-300 p-4 text-zinc-950 shadow-[4px_4px_0_#09090b]">
          <p className="font-black">
            {issued.kind === "password"
              ? dictionary.super.passwordIssuedOnce
              : dictionary.super.resetLinkIssued}
          </p>
          <p className="mt-1 font-semibold">{issued.email}</p>
          <p className="mt-1 text-sm font-black uppercase">
            {issued.mailed ? dictionary.super.mailed : dictionary.super.mailNotSent}
          </p>
          <p className="mt-2 break-all rounded-xl border-4 border-zinc-950 bg-white px-3 py-3 font-black">
            {issued.value}
          </p>
          <button
            type="button"
            className="mt-3 min-h-12 rounded-xl border-4 border-zinc-950 bg-zinc-950 px-4 text-sm font-black text-amber-300"
            onClick={() => setIssued(null)}
          >
            {dictionary.super.hideSecret}
          </button>
        </div>
      ) : null}
      {items.length === 0 ? (
        <p className="rounded-xl border-4 border-zinc-950 bg-white px-4 py-3 font-black">
          {dictionary.super.resetRequestsEmpty}
        </p>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li
              key={item.id}
              className="rounded-2xl border-4 border-zinc-950 bg-amber-300 p-4 text-zinc-950 shadow-[4px_4px_0_#09090b]"
            >
              <p className="text-xl font-black">{item.displayName || item.email}</p>
              <p className="font-semibold">{item.email}</p>
              <p className="text-sm font-black uppercase">{roleLabel(item.role)}</p>
              <p className="text-sm font-semibold">
                {dictionary.super.requestedAt}:{" "}
                {new Date(item.createdAt).toLocaleString(locale === "zh-TW" ? "zh-TW" : locale)}
              </p>
              <label className="mt-3 block text-sm font-black">
                {dictionary.super.passwordOptional}
                <input
                  type="password"
                  autoComplete="new-password"
                  value={passwords[item.id] ?? ""}
                  onChange={(event) =>
                    setPasswords((current) => ({ ...current, [item.id]: event.target.value }))
                  }
                  className="mt-1 min-h-14 w-full min-w-0 rounded-xl border-4 border-zinc-950 bg-white px-3 text-lg font-semibold"
                />
              </label>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => void act(item.id, "send-password")}
                  className="min-h-14 rounded-xl border-4 border-zinc-950 bg-zinc-950 text-lg font-black text-amber-300 disabled:opacity-60"
                >
                  {dictionary.super.sendPassword}
                </button>
                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => void act(item.id, "send-reset")}
                  className="min-h-14 rounded-xl border-4 border-zinc-950 bg-white text-lg font-black disabled:opacity-60"
                >
                  {dictionary.super.sendReset}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
