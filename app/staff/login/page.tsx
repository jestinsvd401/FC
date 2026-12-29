"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { loginSchema } from "@/lib/admin-schemas";
import { isLoginRole, loginOptions } from "@/lib/login-options";
import { ErrorState } from "@/components/ui/ErrorState";
import { CardSkeleton } from "@/components/ui/Skeleton";

type FormValues = { email: string; password: string };

function StaffLoginForm() {
  const { dictionary } = useLanguage();
  const router = useRouter();
  const params = useSearchParams();
  const role = params.get("role");
  const from = params.get("from");
  const options = loginOptions(dictionary);
  const selected = isLoginRole(role) ? options.find((item) => item.role === role) : null;
  const [error, setError] = useState<string | null>(null);
  const form = useForm<FormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  useEffect(() => {
    if (role !== "SUPER_ADMIN") {
      form.setValue("email", "");
      return;
    }
    void fetch("/api/staff/login-hints", { credentials: "include", cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { superAdminEmail?: string } | null) => {
        if (data?.superAdminEmail && !form.getValues("email")) {
          form.setValue("email", data.superAdminEmail);
        }
      })
      .catch(() => undefined);
  }, [form, role]);

  async function onSubmit(values: FormValues) {
    if (!selected) return;
    setError(null);
    const response = await fetch("/api/auth/login", {
      method: "POST",
      credentials: "include",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...values, role: selected.role }),
    });
    if (!response.ok) {
      setError(dictionary.staff.loginFailed);
      return;
    }
    const data = (await response.json()) as { redirect?: string; staffStatus?: string };
    const dest =
      data.staffStatus && data.staffStatus !== "ADMITTED"
        ? data.redirect || "/staff/pending"
        : from || data.redirect || "/staff/desk";
    router.push(dest);
    router.refresh();
  }

  if (!selected) {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-black">{dictionary.staff.pickLogin}</h1>
        <div className="grid gap-3">
          {options.map((item) => (
            <Link
              key={item.role}
              href={item.href}
              className="rounded-2xl border-4 border-zinc-950 bg-zinc-950 px-4 py-4 text-amber-300 shadow-[4px_4px_0_#09090b]"
            >
              <span className="block text-xl font-black">{item.label}</span>
              <span className="mt-1 block text-sm font-semibold text-white">{item.hint}</span>
            </Link>
          ))}
        </div>
      </div>
    );
  }

  const hint =
    selected.role === "SUPER_ADMIN"
      ? dictionary.staff.superLoginHint
      : selected.role === "WORKER"
        ? dictionary.staff.userAccountHint
        : selected.role === "LANGUAGE_STAFF"
          ? dictionary.staff.registeredStaffHint
          : dictionary.staff.loginHint;

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-black">{selected.label}</h1>
      <p className="font-semibold">{hint}</p>
      {error ? <ErrorState message={error} /> : null}
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
        <label className="block text-sm font-black">
          {dictionary.staff.email}
          <input
            {...form.register("email")}
            type="email"
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            inputMode="email"
            className="mt-1 min-h-14 w-full min-w-0 rounded-xl border-4 border-zinc-950 px-3 text-lg font-semibold"
          />
        </label>
        <label className="block text-sm font-black">
          {dictionary.staff.password}
          <input
            {...form.register("password")}
            type="password"
            autoComplete="current-password"
            className="mt-1 min-h-14 w-full min-w-0 rounded-xl border-4 border-zinc-950 px-3 text-lg font-semibold"
          />
        </label>
        <button
          type="submit"
          className="min-h-14 w-full rounded-xl border-4 border-zinc-950 bg-zinc-950 text-lg font-black text-amber-300"
        >
          {dictionary.staff.login}
        </button>
      </form>
      {selected.register ? (
        <Link href={selected.register} className="block text-center text-lg font-black underline">
          {dictionary.staff.register}
        </Link>
      ) : null}
      <Link href="/staff/login" className="block text-center text-lg font-black underline">
        {dictionary.staff.pickLogin}
      </Link>
      <Link href="/staff/forgot" className="block text-center text-lg font-black underline">
        {dictionary.staff.forgotPassword}
      </Link>
    </div>
  );
}

export default function StaffLoginPage() {
  return (
    <Suspense fallback={<CardSkeleton />}>
      <StaffLoginForm />
    </Suspense>
  );
}
