"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { loginSchema } from "@/lib/admin-schemas";
import { ErrorState } from "@/components/ui/ErrorState";
import { CardSkeleton } from "@/components/ui/Skeleton";

type FormValues = { email: string; password: string };

function StaffLoginForm() {
  const { dictionary } = useLanguage();
  const router = useRouter();
  const params = useSearchParams();
  const role = params.get("role");
  const from = params.get("from");
  const [error, setError] = useState<string | null>(null);
  const defaultEmail = role === "LANGUAGE_STAFF" ? "" : role === "SUPER_ADMIN" ? "" : "";
  const form = useForm<FormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: defaultEmail, password: "" },
  });

  useEffect(() => {
    if (role !== "SUPER_ADMIN") return;
    void fetch("/api/staff/login-hints")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { superAdminEmail?: string } | null) => {
        if (data?.superAdminEmail) form.setValue("email", data.superAdminEmail);
      })
      .catch(() => undefined);
  }, [form, role]);

  async function onSubmit(values: FormValues) {
    setError(null);
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (!response.ok) {
      setError(dictionary.staff.loginFailed);
      return;
    }
    const data = (await response.json()) as { redirect?: string };
    router.push(from || data.redirect || "/staff/desk");
    router.refresh();
  }

  const hint =
    role === "SUPER_ADMIN" ? dictionary.staff.superLoginHint : dictionary.staff.loginHint;

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-black">{dictionary.staff.loginTitle}</h1>
      <p className="font-semibold">{hint}</p>
      {error ? <ErrorState message={error} /> : null}
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
        <label className="block text-sm font-black">
          {dictionary.staff.email}
          <input
            {...form.register("email")}
            type="email"
            className="mt-1 min-h-14 w-full min-w-0 rounded-xl border-4 border-zinc-950 px-3 text-lg font-semibold"
          />
        </label>
        <label className="block text-sm font-black">
          {dictionary.staff.password}
          <input
            {...form.register("password")}
            type="password"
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
