"use client";

import { useEffect, useState } from "react";
import { SuperHubNav } from "@/components/staff/SuperHubNav";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { CardSkeleton } from "@/components/ui/Skeleton";

type MailItem = {
  id: string;
  kind: string;
  toEmail: string;
  subject: string;
  body: string;
  relatedEmail: string;
  actionUrl: string;
  sentAt: string | Date | null;
  createdAt: string | Date;
};

export default function SuperMailPage() {
  const { dictionary } = useLanguage();
  const [items, setItems] = useState<MailItem[] | null>(null);

  useEffect(() => {
    void fetch("/api/super/mail")
      .then((response) => (response.ok ? response.json() : { items: [] }))
      .then((data: { items?: MailItem[] }) => setItems(data.items ?? []))
      .catch(() => setItems([]));
  }, []);

  return (
    <div className="space-y-4">
      <SuperHubNav />
      <h1 className="text-3xl font-black">{dictionary.super.mail}</h1>
      <p className="font-semibold">{dictionary.super.mailHint}</p>
      {!items ? <CardSkeleton /> : null}
      {items && items.length === 0 ? (
        <p className="rounded-xl border-4 border-zinc-950 bg-white px-4 py-3 font-black">{dictionary.super.mailEmpty}</p>
      ) : null}
      <ul className="space-y-3">
        {(items ?? []).map((item) => (
          <li key={item.id} className="rounded-2xl border-4 border-zinc-950 bg-white p-4 shadow-[4px_4px_0_#09090b]">
            <p className="text-sm font-black uppercase">{item.kind}</p>
            <p className="mt-1 text-xl font-black">{item.subject}</p>
            <p className="mt-1 font-semibold">To: {item.toEmail}</p>
            <p className="font-semibold">Account: {item.relatedEmail}</p>
            <p className="whitespace-pre-wrap font-semibold leading-snug">{item.body}</p>
            {item.actionUrl ? (
              <a href={item.actionUrl} className="mt-2 inline-block text-lg font-black underline">
                {item.actionUrl.includes("/staff/reset")
                  ? dictionary.staff.resetTitle
                  : item.actionUrl.includes("/staff/super")
                    ? dictionary.super.hubTitle
                    : dictionary.super.people}
              </a>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
