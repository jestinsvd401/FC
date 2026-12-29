"use client";

import { useCallback, useEffect, useState } from "react";
import { SuperHubNav } from "@/components/staff/SuperHubNav";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { chatTraceBubbleClass, isStaffChatMessage } from "@/lib/chat-bubble";
import { mapDeskKind } from "@/lib/desk";
import type { ChatMessageRecord, ChatSessionRecord } from "@/types/support";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";

type Trace = ChatSessionRecord & { messages: ChatMessageRecord[] };

export default function SuperChatTracesPage() {
  const { dictionary } = useLanguage();
  const [items, setItems] = useState<Trace[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setError(false);
    void fetch("/api/staff/chats")
      .then((response) => {
        if (!response.ok) throw new Error("traces");
        return response.json() as Promise<{ items: Trace[] }>;
      })
      .then((data) => setItems(data.items ?? []))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-4">
      <SuperHubNav />
      <h1 className="text-3xl font-black">{dictionary.staff.traces}</h1>
      <p className="font-semibold">{dictionary.staff.tracesHint}</p>
      {loading ? <CardSkeleton /> : null}
      {error ? <ErrorState message={dictionary.common.error} onRetry={load} /> : null}
      {!loading && !error && items.length === 0 ? <EmptyState title={dictionary.staff.inboxEmpty} /> : null}
      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item.id} className="rounded-xl border-4 border-zinc-950 bg-white p-3">
            <button
              type="button"
              onClick={() => setOpen(open === item.id ? null : item.id)}
              className="w-full text-left"
            >
              <p className="font-black">
                {(() => {
                  const kind = mapDeskKind(item.serviceKind);
                  const label =
                    kind === "MEDICAL"
                      ? dictionary.visit.medical
                      : kind === "LEGAL"
                        ? dictionary.visit.legal
                        : dictionary.visit.counselor;
                  return `${label} · ${item.language} · ${item.status}`;
                })()}
              </p>
              <p className="text-sm font-bold break-all">
                {dictionary.staff.userAccount}: {item.workerName || item.workerEmail || item.workerId}
                {item.workerRole ? ` · ${item.workerRole}` : ""}
                {item.workerEmail && item.workerName ? ` · ${item.workerEmail}` : ""}
              </p>
              <p className="text-sm font-bold break-all">
                {dictionary.staff.registeredStaff}: {item.staffName || item.staffEmail || "unassigned"}
                {item.staffRole ? ` · ${item.staffRole}` : ""}
                {item.staffEmail && item.staffName ? ` · ${item.staffEmail}` : ""}
              </p>
              <p className="text-sm font-bold break-all">
                {dictionary.staff.administrators}: {item.assigneeName || item.assigneeEmail || item.assigneeId || "unassigned"}
              </p>
              <p className="text-sm font-bold">
                {dictionary.chat.langMatch}:{item.languageMatch ? "Y" : "N"} ·{" "}
                {dictionary.chat.admittedMatch}:{item.admittedMatch ? "Y" : "N"} ·{" "}
                {dictionary.chat.kindMatch}:{item.kindMatch ? "Y" : "N"} · linkage:
                {item.linkageOk ? "Y" : "N"}
              </p>
            </button>
            {open === item.id ? (
              <ul className="mt-3 space-y-2">
                {(item.messages ?? []).map((message) => (
                  <li key={message.id} className={chatTraceBubbleClass(message.from)}>
                    <span className="font-black">
                      {isStaffChatMessage(message.from) ? dictionary.chat.staffSide : dictionary.chat.userSide}:
                    </span>{" "}
                    {message.body}
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
