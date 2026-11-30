"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useForm } from "react-hook-form";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { resetPasswordSchema } from "@/lib/admin-schemas";
import { ErrorState } from "@/components/ui/ErrorState";
import { CardSkeleton } from "@/components/ui/Skeleton";

type FormValues = { token: string; password: string };

function ResetForm() {
  const { dictionary } = useLanguage();
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const [error, setError] = useState<string | null>(null);
  const form = useForm<FormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token, password: "" },
  });

  async function onSubmit(values: FormValues) {
    setError(null);
    const response = await fetch("/api/auth/reset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (!response.ok) {
      setError(dictionary.staff.resetFailed);
      return;
    }
    router.push("/staff/login");
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-black">{dictionary.staff.resetTitle}</h1>
      <p className="font-semibold">{dictionary.staff.resetHint}</p>
      {error ? <ErrorState message={error} /> : null}
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
        <input type="hidden" {...form.register("token")} />
        <label className="block text-sm font-black">
          {dictionary.staff.newPassword}
          <input
            {...form.register("password")}
            type="password"
            autoComplete="new-password"
            className="mt-1 min-h-14 w-full min-w-0 rounded-xl border-4 border-zinc-950 px-3 text-lg font-semibold"
          />
        </label>
        <button
          type="submit"
          className="min-h-14 w-full rounded-xl border-4 border-zinc-950 bg-zinc-950 text-lg font-black text-amber-300"
        >
          {dictionary.staff.resetSubmit}
        </button>
      </form>
      <Link href="/staff/login" className="block text-center text-lg font-black underline">
        {dictionary.staff.backToLogin}
      </Link>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<CardSkeleton />}>
      <ResetForm />
    </Suspense>
  );
}
