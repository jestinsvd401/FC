"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { User } from "lucide-react";
import { UserActivityHistory } from "@/components/account/UserActivityHistory";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { iconHoverClass } from "@/lib/icon-hover";
import type { ChatHistoryItem, CheckInRecord } from "@/types/support";
import { CardSkeleton } from "@/components/ui/Skeleton";

export default function UserHistoryPage() {
  const { dictionary } = useLanguage();
  const [items, setItems] = useState<ChatHistoryItem[] | null>(null);
  const [checkIns, setCheckIns] = useState<CheckInRecord[]>([]);

  useEffect(() => {
    void fetch("/api/account/chats")
      .then((response) => (response.ok ? response.json() : { items: [], checkIns: [] }))
      .then((data: { items?: ChatHistoryItem[]; checkIns?: CheckInRecord[] }) => {
        setItems(data.items ?? []);
        setCheckIns(data.checkIns ?? []);
      })
      .catch(() => {
        setItems([]);
        setCheckIns([]);
      });
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-black">{dictionary.staff.activityHistory}</h1>
      <p className="text-lg font-semibold leading-snug">{dictionary.staff.activityHistoryHint}</p>
      <Link
        href="/account"
        className={`group inline-flex min-h-14 items-center justify-center gap-2 rounded-xl border-4 bg-amber-300 px-4 text-lg font-black text-zinc-950 ${iconHoverClass}`}
      >
        <User className="size-5" strokeWidth={2.5} aria-hidden />
        {dictionary.staff.userAccount}
      </Link>
      {items === null ? <CardSkeleton /> : null}
      <UserActivityHistory items={items} checkIns={checkIns} />
    </div>
  );
}
