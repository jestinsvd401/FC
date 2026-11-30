"use client";

import Link from "next/link";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { loginOptions } from "@/lib/login-options";

export default function StaffOfficePage() {
  const { dictionary } = useLanguage();
  const options = loginOptions(dictionary);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border-4 border-zinc-950 bg-zinc-950 p-5 text-amber-300">
        <h1 className="text-3xl font-black">{dictionary.staff.pickLogin}</h1>
        <p className="mt-2 text-lg font-semibold text-white">{dictionary.staff.officeIntro}</p>
      </section>
      {options.map((item) => (
        <div key={item.role} className="rounded-2xl border-4 border-zinc-950 bg-white p-4">
          <h2 className="text-2xl font-black">{item.label}</h2>
          <p className="font-semibold">{item.hint}</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <Link
              href={item.href}
              className="inline-flex min-h-14 items-center justify-center rounded-xl border-4 border-zinc-950 bg-zinc-950 text-lg font-black text-amber-300"
            >
              {dictionary.staff.login}
            </Link>
            {item.register ? (
              <Link
                href={item.register}
                className="inline-flex min-h-14 items-center justify-center rounded-xl border-4 border-zinc-950 bg-amber-300 text-lg font-black"
              >
                {dictionary.staff.register}
              </Link>
            ) : (
              <span />
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
