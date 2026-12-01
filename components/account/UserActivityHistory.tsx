"use client";

import Link from "next/link";
import { mapDeskKind, type DeskKindName } from "@/lib/desk";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { iconHoverClass } from "@/lib/icon-hover";
import type { ChatHistoryItem, CheckInRecord } from "@/types/support";
import { EmptyState } from "@/components/ui/EmptyState";

function deskLabel(
  kind: DeskKindName,
  dictionary: ReturnType<typeof useLanguage>["dictionary"],
) {
  if (kind === "MEDICAL") return dictionary.visit.medical;
  if (kind === "LEGAL") return dictionary.visit.legal;
  return dictionary.visit.counselor;
}

export function UserActivityHistory({
  items,
  checkIns,
}: {
  items: ChatHistoryItem[] | null;
  checkIns?: CheckInRecord[] | null;
}) {
  const { dictionary, locale } = useLanguage();

  if (items === null) return null;
  const savedChecks = checkIns ?? [];
  if (items.length === 0 && savedChecks.length === 0) {
    return <EmptyState title={dictionary.staff.noHistory} />;
  }

  return (
    <div className="space-y-6">
      {savedChecks.length > 0 ? (
        <section className="space-y-3">
          <h3 className="text-xl font-black">{dictionary.staff.checkInResults}</h3>
          <ul className="space-y-3">
            {savedChecks.map((item) => (
              <li
                key={item.id}
                className="space-y-2 rounded-2xl border-4 border-zinc-950 bg-amber-300 p-3 text-zinc-950 shadow-[4px_4px_0_#09090b]"
              >
                <p className="text-lg font-black">{dictionary.checkIn.result}</p>
                <p className="text-xl font-black">
                  {dictionary.checkIn.moodLabel}: {item.moodScore}/5
                </p>
                <p className="text-xl font-black">
                  {dictionary.checkIn.stressLabel}: {item.stressLevel}/5
                </p>
                {item.notes ? <p className="text-base font-semibold leading-snug">{item.notes}</p> : null}
                <p className="text-sm font-bold">{new Date(item.createdAt).toLocaleString(locale)}</p>
                <Link
                  href="/check-in"
                  className={`inline-flex min-h-14 w-full items-center justify-center rounded-xl border-4 bg-zinc-950 px-4 text-lg font-black text-amber-300 ${iconHoverClass}`}
                >
                  {dictionary.checkIn.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {items.length > 0 ? (
        <ul className="space-y-4">
          {items.map((item) => {
            const kind = mapDeskKind(item.serviceKind);
            const href = `/chat?lang=${encodeURIComponent(item.language)}&kind=${encodeURIComponent(kind)}`;
            return (
              <li
                key={item.id}
                className="space-y-3 rounded-2xl border-4 border-zinc-950 bg-white p-3 shadow-[4px_4px_0_#09090b]"
              >
                <p className="text-lg font-black leading-tight">
                  {deskLabel(kind, dictionary)} · {item.language} · {item.status}
                  {item.fromVisitor ? ` · ${dictionary.staff.anonymousSession}` : ""}
                </p>
                <p className="text-sm font-bold">
                  {item.assigneeName || item.staffName || item.volunteerAlias}
                </p>
                <ul className="space-y-2">
                  {item.messages.length === 0 ? (
                    <li className="rounded-xl border-2 border-zinc-950 bg-zinc-100 px-3 py-2 text-sm font-bold">
                      {dictionary.staff.inboxEmpty}
                    </li>
                  ) : (
                    item.messages.map((message) => {
                      const mine = message.from === "visitor";
                      return (
                        <li
                          key={message.id}
                          className={`max-w-[95%] rounded-xl border-4 border-zinc-950 px-3 py-2 text-base font-bold ${
                            mine ? "bg-blue-800 text-white" : "ml-auto bg-amber-300 text-zinc-950"
                          }`}
                        >
                          <span className="block text-xs font-black uppercase tracking-wide opacity-90">
                            {mine ? dictionary.staff.youSent : dictionary.staff.staffReplied}
                          </span>
                          <span className="mt-1 block leading-snug">{message.body}</span>
                        </li>
                      );
                    })
                  )}
                </ul>
                <Link
                  href={href}
                  className={`inline-flex min-h-14 w-full items-center justify-center rounded-xl border-4 bg-zinc-950 px-4 text-lg font-black text-amber-300 ${iconHoverClass}`}
                >
                  {dictionary.staff.continueChat}
                </Link>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
