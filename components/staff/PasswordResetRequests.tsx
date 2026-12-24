"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/ErrorState";

type ResetRequest = {
  id: string;
  email: string;
  displayName: string;
  role: string;
  status: "PENDING" | "RESET_SENT" | "DONE";
  createdAt: string;
};

type ActionResult = {
  id: string;
  message: string;
  detail?: string;
};

export function PasswordResetRequests() {
  const { dictionary } = useLanguage();
  const copy = dictionary.super;
  const [items, setItems] = useState<ResetRequest[] | null>(null);
  const [error, setError] = useState(false);
  const [passwords, setPasswords] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [result, setResult] = useState<ActionResult | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  function load() {
    void fetch("/api/super/password-resets", { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("list");
        return response.json() as Promise<{ items?: ResetRequest[] }>;
      })
      .then((data) => {
        setItems(data.items ?? []);
        setError(false);
      })
      .catch(() => {
        setItems([]);
        setError(true);
      });
  }

  useEffect(() => {
    void fetch("/api/super/password-resets", { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("list");
        return response.json() as Promise<{ items?: ResetRequest[] }>;
      })
      .then((data) => {
        setItems(data.items ?? []);
        setError(false);
      })
      .catch(() => {
        setItems([]);
        setError(true);
      });
  }, []);

  const roleLabel = (role: string) => {
    if (role === "WORKER") return dictionary.staff.userAccount;
    if (role === "LANGUAGE_STAFF") return dictionary.staff.registeredStaff;
    if (role === "ADMIN") return dictionary.staff.administrators;
    return role;
  };

  async function sendPassword(id: string) {
    const password = passwords[id]?.trim() ?? "";
    if (password.length < 4) {
      setActionError(copy.resetPasswordShort);
      return;
    }
    setBusyId(id);
    setActionError(null);
    setResult(null);
    const response = await fetch("/api/super/password-resets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action: "send-password", password }),
    });
    setBusyId(null);
    if (!response.ok) {
      setActionError(dictionary.common.error);
      return;
    }
    const data = (await response.json()) as { email?: string; password?: string; sent?: boolean };
    setPasswords((current) => ({ ...current, [id]: "" }));
    setResult({
      id,
      message: data.sent ? copy.resetPasswordSent : copy.resetPasswordReady,
      detail: data.password ? `${data.email ?? ""} · ${data.password}` : undefined,
    });
    load();
  }

  async function sendReset(id: string) {
    setBusyId(id);
    setActionError(null);
    setResult(null);
    const response = await fetch("/api/super/password-resets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action: "send-reset" }),
    });
    setBusyId(null);
    if (!response.ok) {
      setActionError(dictionary.common.error);
      return;
    }
    const data = (await response.json()) as { resetUrl?: string; sent?: boolean };
    setResult({
      id,
      message: data.sent ? copy.resetOptionSent : copy.resetOptionReady,
      detail: data.resetUrl,
    });
    load();
  }

  return (
    <section className="space-y-3">
      <h2 className="text-2xl font-black">{copy.resetRequests}</h2>
      <p className="font-semibold leading-snug">{copy.resetRequestsHint}</p>
      {!items ? <CardSkeleton /> : null}
      {error ? (
        <ErrorState
          message={dictionary.common.error}
          onRetry={() => {
            setError(false);
            load();
          }}
        />
      ) : null}
      {actionError ? <p className="font-black text-red-700">{actionError}</p> : null}
      {result ? (
        <div className="rounded-xl border-4 border-zinc-950 bg-amber-300 px-4 py-3">
          <p className="font-black">{result.message}</p>
          {result.detail ? <p className="mt-1 break-all font-semibold">{result.detail}</p> : null}
        </div>
      ) : null}
      {items && items.length === 0 && !error ? (
        <p className="rounded-xl border-4 border-zinc-950 bg-white px-4 py-3 font-black">{copy.resetRequestsEmpty}</p>
      ) : null}
      <ul className="space-y-3">
        {(items ?? []).map((item) => (
          <li key={item.id} className="space-y-2 rounded-2xl border-4 border-zinc-950 bg-white p-4 shadow-[4px_4px_0_#09090b]">
            <p className="text-xl font-black break-all">{item.displayName || item.email}</p>
            <p className="font-semibold break-all">{item.email}</p>
            <p className="text-sm font-bold">
              {roleLabel(item.role)}
              {item.status === "RESET_SENT" ? ` · ${copy.resetOptionIssued}` : ""}
            </p>
            <label className="block text-sm font-black">
              {dictionary.staff.newPassword}
              <input
                type="text"
                value={passwords[item.id] ?? ""}
                onChange={(event) =>
                  setPasswords((current) => ({ ...current, [item.id]: event.target.value }))
                }
                autoComplete="off"
                className="mt-1 min-h-12 w-full rounded-xl border-4 border-zinc-950 px-3 font-semibold"
              />
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={busyId === item.id}
                onClick={() => void sendPassword(item.id)}
                className="min-h-12 flex-1 rounded-xl border-4 border-zinc-950 bg-zinc-950 px-3 font-black text-amber-300 disabled:opacity-40"
              >
                {copy.sendPassword}
              </button>
              <button
                type="button"
                disabled={busyId === item.id}
                onClick={() => void sendReset(item.id)}
                className="min-h-12 flex-1 rounded-xl border-4 border-zinc-950 bg-emerald-800 px-3 font-black text-white disabled:opacity-40"
              >
                {copy.sendResetOption}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
