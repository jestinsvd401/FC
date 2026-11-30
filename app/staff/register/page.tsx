"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { registerSchema } from "@/lib/admin-schemas";
import { ErrorState } from "@/components/ui/ErrorState";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { LOCALES, LOCALE_LABELS } from "@/types/i18n";
import { DESK_KINDS } from "@/lib/desk";
import { isLocale } from "@/lib/staff-roles";
type FormValues = {
  email: string;
  password: string;
  displayName: string;
  phone: string;
  organization: string;
  role: "ADMIN" | "LANGUAGE_STAFF" | "WORKER";
  languagePref: "en" | "zh-TW" | "id" | "vi" | "tl" | "th";
  deskKind: "COUNSELOR" | "MEDICAL" | "LEGAL";
};

function StaffRegisterForm() {
  const { dictionary, locale } = useLanguage();
  const router = useRouter();
  const params = useSearchParams();
  const requestedRole =
    params.get("role") === "LANGUAGE_STAFF"
      ? "LANGUAGE_STAFF"
      : params.get("role") === "WORKER"
        ? "WORKER"
        : "ADMIN";
  const langParam = params.get("lang");
  const requestedLang = isLocale(langParam) ? langParam : locale;
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState(false);

  const defaults = useMemo<FormValues>(
    () => ({
      email: "",
      password: "",
      displayName: "",
      phone: "",
      organization: "",
      role: requestedRole,
      languagePref: requestedLang,
      deskKind: "COUNSELOR",
    }),
    [requestedLang, requestedRole],
  );

  const form = useForm<FormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: defaults,
  });

  async function onSubmit(values: FormValues) {
    setError(null);
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (!response.ok) {
      setError(dictionary.staff.registerFailed);
      return;
    }
    setOk(true);
    router.push(requestedRole === "WORKER" ? "/staff/login?role=WORKER&from=/account" : "/staff/login?from=/staff/pending");
  }

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-black">{dictionary.staff.signUpTitle}</h1>
      <p className="font-semibold">
        {requestedRole === "WORKER" ? dictionary.staff.userAccountHint : dictionary.staff.signUpHint}
      </p>
      <p className="rounded-xl border-4 border-zinc-950 bg-amber-200 px-3 py-2 font-black">
        {requestedRole === "LANGUAGE_STAFF"
          ? `${dictionary.staff.registeredStaff}: ${LOCALE_LABELS[requestedLang]}`
          : requestedRole === "WORKER"
            ? dictionary.staff.userAccount
            : dictionary.staff.administrators}
      </p>
      {error ? <ErrorState message={error} /> : null}
      {ok ? <p className="font-black text-emerald-800">{dictionary.staff.registerOk}</p> : null}
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
        <input type="hidden" {...form.register("role")} />
        <label className="block text-sm font-black">
          {dictionary.staff.displayName}
          <input
            {...form.register("displayName")}
            className="mt-1 min-h-14 w-full rounded-xl border-4 border-zinc-950 px-3 text-lg font-semibold"
          />
        </label>
        <label className="block text-sm font-black">
          {dictionary.staff.email}
          <input
            {...form.register("email")}
            type="email"
            className="mt-1 min-h-14 w-full rounded-xl border-4 border-zinc-950 px-3 text-lg font-semibold"
          />
        </label>
        <label className="block text-sm font-black">
          {dictionary.staff.password}
          <input
            {...form.register("password")}
            type="password"
            className="mt-1 min-h-14 w-full rounded-xl border-4 border-zinc-950 px-3 text-lg font-semibold"
          />
        </label>
        <label className="block text-sm font-black">
          {dictionary.admin.phone}
          <input
            {...form.register("phone")}
            className="mt-1 min-h-14 w-full rounded-xl border-4 border-zinc-950 px-3 text-lg font-semibold"
          />
        </label>
        <label className="block text-sm font-black">
          {dictionary.staff.organization}
          <input
            {...form.register("organization")}
            className="mt-1 min-h-14 w-full rounded-xl border-4 border-zinc-950 px-3 text-lg font-semibold"
          />
        </label>
        {requestedRole === "ADMIN" || requestedRole === "WORKER" ? (
          <label className="block text-sm font-black">
            {dictionary.staff.language}
            <select
              {...form.register("languagePref")}
              className="mt-1 min-h-14 w-full rounded-xl border-4 border-zinc-950 px-3 text-lg font-semibold"
            >
              {LOCALES.map((item) => (
                <option key={item} value={item}>
                  {LOCALE_LABELS[item]}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <input type="hidden" {...form.register("languagePref")} />
        )}
        {requestedRole === "LANGUAGE_STAFF" ? (
          <label className="block text-sm font-black">
            {dictionary.staff.deskKind}
            <select
              {...form.register("deskKind")}
              className="mt-1 min-h-14 w-full rounded-xl border-4 border-zinc-950 px-3 text-lg font-semibold"
            >
              {DESK_KINDS.map((kind) => (
                <option key={kind} value={kind}>
                  {kind === "COUNSELOR"
                    ? dictionary.visit.counselor
                    : kind === "MEDICAL"
                      ? dictionary.visit.medical
                      : dictionary.visit.legal}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <input type="hidden" {...form.register("deskKind")} />
        )}
        <button
          type="submit"
          className="min-h-14 w-full rounded-xl border-4 border-zinc-950 bg-zinc-950 text-lg font-black text-amber-300"
        >
          {dictionary.staff.register}
        </button>
      </form>
    </div>
  );
}

export default function StaffRegisterPage() {
  return (
    <Suspense fallback={<CardSkeleton />}>
      <StaffRegisterForm />
    </Suspense>
  );
}
