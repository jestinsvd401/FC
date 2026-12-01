"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { UserActivityHistory } from "@/components/account/UserActivityHistory";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { iconHoverClass } from "@/lib/icon-hover";
import type { ChatHistoryItem } from "@/types/support";
import { CardSkeleton } from "@/components/ui/Skeleton";

export default function UserHistoryPage() {
  const { dictionary } = useLanguage();
  const [items, setItems] = useState<ChatHistoryItem[] | null>(null);

  useEffect(() => {
    void fetch("/api/account/chats")
      .then((response) => (response.ok ? response.json() : { items: [] }))
      .then((data: { items?: ChatHistoryItem[] }) => setItems(data.items ?? []))
      .catch(() => setItems([]));
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-black">{dictionary.staff.activityHistory}</h1>
      <p className="text-lg font-semibold leading-snug">{dictionary.staff.activityHistoryHint}</p>
      <Link
        href="/account"
        className={`inline-flex min-h-14 items-center justify-center rounded-xl border-4 bg-amber-300 px-4 text-lg font-black text-zinc-950 ${iconHoverClass}`}
      >
        {dictionary.staff.userAccount}
      </Link>
      {items === null ? <CardSkeleton /> : null}
      <UserActivityHistory items={items} />
    </div>
  );
}
