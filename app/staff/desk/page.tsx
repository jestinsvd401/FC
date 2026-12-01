"use client";

import { useCallback, useEffect, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import type { ChatHistoryItem, ChatMessageRecord, ChatSessionRecord } from "@/types/support";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";

export default function LanguageDeskPage() {
  const { dictionary } = useLanguage();
  const [name, setName] = useState("");
  const [lang, setLang] = useState("");
  const [items, setItems] = useState<ChatHistoryItem[]>([]);
  const [active, setActive] = useState<ChatSessionRecord | null>(null);
  const [messages, setMessages] = useState<ChatMessageRecord[]>([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadInbox = useCallback(() => {
    setLoading(true);
    setError(false);
    void fetch("/api/staff/inbox")
      .then((response) => {
        if (!response.ok) throw new Error("inbox");
        return response.json() as Promise<{ items: ChatHistoryItem[] }>;
      })
      .then((data) => setItems((data.items ?? []) as ChatHistoryItem[]))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    void fetch("/api/auth/me")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { item?: { displayName: string; languagePref: string } } | null) => {
        setName(data?.item?.displayName ?? "");
        setLang(data?.item?.languagePref ?? "");
      })
      .catch(() => undefined);
    loadInbox();
  }, [loadInbox]);

  useEffect(() => {
    if (!active) return;
    const tick = () => {
      void fetch(`/api/chat/messages?sessionId=${active.id}`)
        .then((response) => response.json() as Promise<{ messages: ChatMessageRecord[] }>)
        .then((data) => setMessages(data.messages ?? []))
        .catch(() => undefined);
    };
    tick();
    const timer = window.setInterval(tick, 2500);
    return () => window.clearInterval(timer);
  }, [active?.id]);

  async function openSession(session: ChatHistoryItem | ChatSessionRecord) {
    const withMessages = session as ChatHistoryItem;
    setActive(session);
    if (withMessages.messages?.length) setMessages(withMessages.messages);
    if (!session.assigneeId && !session.volunteerId) {
      await fetch("/api/chat/sessions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: session.id }),
      });
    }
  }

  async function send() {
    if (!active || !draft.trim()) return;
    const text = draft.trim();
    setDraft("");
    await fetch("/api/chat/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId: active.id, body: text }),
    });
  }

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-black">{dictionary.staff.deskTitle}</h1>
      <p className="text-lg font-semibold">{dictionary.staff.deskIntro}</p>
      <p className="rounded-xl border-4 border-zinc-950 bg-amber-200 px-3 py-2 font-black">
        {name} · {lang}
      </p>
      {loading ? <CardSkeleton /> : null}
      {error ? <ErrorState message={dictionary.common.error} onRetry={loadInbox} /> : null}
      {!loading && !error && items.length === 0 ? <EmptyState title={dictionary.staff.inboxEmpty} /> : null}
      <ul className="space-y-2">
        {items.map((session) => (
          <li key={session.id}>
            <button
              type="button"
              onClick={() => void openSession(session)}
              className="min-h-14 w-full rounded-xl border-4 border-zinc-950 bg-white px-3 text-left font-black"
            >
              {session.serviceKind} · {session.language} · {session.status}
              {session.messages?.length ? (
                <span className="mt-1 block truncate text-sm font-semibold text-zinc-700">
                  {session.messages[session.messages.length - 1]?.body}
                </span>
              ) : null}
            </button>
          </li>
        ))}
      </ul>
      {active ? (
        <div className="space-y-3 rounded-2xl border-4 border-zinc-950 bg-white p-3">
          <p className="font-black">
            {active.serviceKind} · linkage {active.linkageOk ? "ok" : "no"}
          </p>
          <ul className="min-h-40 space-y-2">
            {messages.map((message) => (
              <li
                key={message.id}
                className={`max-w-[90%] rounded-xl border-4 border-zinc-950 px-3 py-2 font-bold ${
                  message.from === "staff" ? "ml-auto bg-amber-300" : "bg-blue-800 text-white"
                }`}
              >
                {message.body}
              </li>
            ))}
          </ul>
          <div className="flex gap-2">
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              className="min-h-14 flex-1 rounded-xl border-4 border-zinc-950 px-3 text-lg font-semibold"
            />
            <button
              type="button"
              onClick={() => void send()}
              className="min-h-14 rounded-xl border-4 border-zinc-950 bg-zinc-950 px-4 font-black text-amber-300"
            >
              {dictionary.chat.send}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
