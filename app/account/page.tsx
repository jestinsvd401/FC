"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import type { ChatSessionRecord } from "@/types/support";
import { CardSkeleton } from "@/components/ui/Skeleton";

export default function UserAccountPage() {
  const { dictionary } = useLanguage();
  const router = useRouter();
  const [name, setName] = useState("");
  const [items, setItems] = useState<ChatSessionRecord[] | null>(null);

  useEffect(() => {
    void fetch("/api/auth/me")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { item?: { displayName: string } } | null) => {
        setName(data?.item?.displayName ?? "");
      })
      .catch(() => undefined);
    void fetch("/api/account/chats")
      .then((response) => (response.ok ? response.json() : { items: [] }))
      .then((data: { items?: ChatSessionRecord[] }) => setItems(data.items ?? []))
      .catch(() => setItems([]));
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-black">{dictionary.staff.userAccount}</h1>
      <p className="font-semibold">{name ? `${dictionary.staff.userAccountHint}` : dictionary.staff.userAccountHint}</p>
      <div className="grid gap-2 sm:grid-cols-2">
        <Link
          href="/visit?intent=chat"
          className="inline-flex min-h-14 items-center justify-center rounded-xl border-4 border-zinc-950 bg-zinc-950 text-lg font-black text-amber-300"
        >
          {dictionary.staff.contactStaff}
        </Link>
        <Link
          href="/"
          className="inline-flex min-h-14 items-center justify-center rounded-xl border-4 border-zinc-950 bg-amber-300 text-lg font-black"
        >
          {dictionary.nav.home}
        </Link>
        <Link
          href="/staff/profile"
          className="inline-flex min-h-14 items-center justify-center rounded-xl border-4 border-zinc-950 bg-white text-lg font-black"
        >
          {dictionary.staff.updateProfile}
        </Link>
        <button
          type="button"
          onClick={() => void logout()}
          className="inline-flex min-h-14 items-center justify-center rounded-xl border-4 border-zinc-950 bg-red-600 text-lg font-black text-white"
        >
          {dictionary.admin.logout}
        </button>
      </div>
      <h2 className="text-2xl font-black">{dictionary.staff.myChats}</h2>
      {items === null ? <CardSkeleton /> : null}
      {items && items.length === 0 ? (
        <p className="rounded-xl border-4 border-zinc-950 bg-white px-4 py-3 font-black">{dictionary.staff.inboxEmpty}</p>
      ) : null}
      <ul className="space-y-2">
        {(items ?? []).map((item) => (
          <li key={item.id}>
            <Link
              href={`/chat?lang=${encodeURIComponent(item.language)}&kind=${encodeURIComponent(item.serviceKind)}`}
              className="block rounded-xl border-4 border-zinc-950 bg-white px-4 py-3 font-black"
            >
              {item.serviceKind} · {item.language} · {item.status}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
