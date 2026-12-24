"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { forgotPasswordSchema } from "@/lib/admin-schemas";
import { ErrorState } from "@/components/ui/ErrorState";

type FormValues = { email: string; password: string };

export default function ForgotPasswordPage() {
  const { dictionary } = useLanguage();
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const form = useForm<FormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: FormValues) {
    setError(null);
    const response = await fetch("/api/auth/forgot", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (!response.ok) {
      setError(dictionary.staff.loginFailed);
      return;
    }
    setSent(true);
  }

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-black">{dictionary.staff.forgotPassword}</h1>
      <p className="font-semibold">{dictionary.staff.forgotHint}</p>
      {error ? <ErrorState message={error} /> : null}
      {sent ? (
        <p className="rounded-xl border-4 border-zinc-950 bg-amber-300 px-4 py-3 text-lg font-black text-zinc-950">
          {dictionary.staff.forgotSent}
        </p>
      ) : (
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
            {dictionary.staff.forgotSubmit}
          </button>
        </form>
      )}
      <Link href="/staff/login" className="block text-center text-lg font-black underline">
        {dictionary.staff.backToLogin}
      </Link>
    </div>
  );
}
