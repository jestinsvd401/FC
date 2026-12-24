"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, MessageCircle, Send, UserPlus } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { iconHoverClass } from "@/lib/icon-hover";
import { isPendingStaffApplication, isPrivateStaffThread } from "@/lib/chat-rules";
import { mapDeskKind } from "@/lib/desk";
import type { ChatHistoryItem, ChatMessageRecord, ChatSessionRecord } from "@/types/support";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";

type DirectoryStaff = {
  id: string;
  displayName: string;
  email: string;
  languagePref: string;
  deskKind: string;
};

export default function LanguageDeskPage() {
  const { dictionary } = useLanguage();
  const [name, setName] = useState("");
  const [lang, setLang] = useState("");
  const [role, setRole] = useState("");
  const [items, setItems] = useState<ChatHistoryItem[]>([]);
  const [active, setActive] = useState<ChatSessionRecord | null>(null);
  const [messages, setMessages] = useState<ChatMessageRecord[]>([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [staffOptions, setStaffOptions] = useState<DirectoryStaff[]>([]);
  const [staffId, setStaffId] = useState("");
  const [connecting, setConnecting] = useState(false);
  const [accepting, setAccepting] = useState(false);
  const canConnectRole = role === "ADMIN" || role === "SUPER_ADMIN";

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
      .then((data: { item?: { displayName: string; languagePref: string; role: string } } | null) => {
        setName(data?.item?.displayName ?? "");
        setLang(data?.item?.languagePref ?? "");
        setRole(data?.item?.role ?? "");
      })
      .catch(() => undefined);
    loadInbox();
  }, [loadInbox]);

  useEffect(() => {
    if (!canConnectRole) return;
    void fetch("/api/staff/directory")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { items?: DirectoryStaff[] } | null) => {
        setStaffOptions(data?.items ?? []);
      })
      .catch(() => undefined);
  }, [canConnectRole]);

  useEffect(() => {
    if (!active) return;
    const tick = () => {
      void fetch(`/api/chat/messages?sessionId=${encodeURIComponent(active.id)}`)
        .then((response) =>
          response.ok ? (response.json() as Promise<{ messages?: ChatMessageRecord[] }>) : null,
        )
        .then((data) => {
          if (data?.messages) setMessages(data.messages);
        })
        .catch(() => undefined);
    };
    tick();
    const timer = window.setInterval(tick, 2500);
    return () => window.clearInterval(timer);
  }, [active?.id]);

  async function openSession(session: ChatHistoryItem | ChatSessionRecord) {
    const withMessages = session as ChatHistoryItem;
    setActive(session);
    setStaffId("");
    if (withMessages.messages?.length) setMessages(withMessages.messages);
    if (!session.assigneeId && !session.volunteerId && !isPendingStaffApplication(session)) {
      await fetch("/api/chat/sessions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: session.id }),
      });
    }
  }

  async function acceptApplication() {
    if (!active) return;
    setAccepting(true);
    try {
      const result = await fetch("/api/chat/sessions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: active.id }),
      }).then((response) => response.json() as Promise<{ session?: ChatSessionRecord }>);
      if (result.session) {
        setActive(result.session);
        loadInbox();
      }
    } finally {
      setAccepting(false);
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

  async function connectStaff() {
    if (!active || !staffId) return;
    setConnecting(true);
    try {
      const result = await fetch("/api/chat/sessions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: active.id, staffId }),
      }).then((response) => response.json() as Promise<{ session?: ChatSessionRecord }>);
      if (!result.session) return;
      loadInbox();
      if (role === "ADMIN") {
        setActive(null);
        setMessages([]);
        return;
      }
      setActive(result.session);
    } finally {
      setConnecting(false);
    }
  }

  const privateActive = active ? isPrivateStaffThread(active) : false;
  const pendingApplication = active ? isPendingStaffApplication(active) : false;
  const showConnect = Boolean(active && canConnectRole && !privateActive);
  const showAccept = Boolean(active && role === "LANGUAGE_STAFF" && pendingApplication);
  const canStaffReply = Boolean(active) && !showAccept;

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
              className={`group flex min-h-14 w-full items-center gap-3 rounded-xl border-4 bg-white px-3 text-left font-black ${iconHoverClass}`}
            >
              <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl border-2 bg-zinc-950 text-amber-300 ${iconHoverClass}`}>
                <MessageCircle className="size-5" strokeWidth={2.5} aria-hidden />
              </span>
              <span className="min-w-0">
                {session.serviceKind} · {session.language} · {session.status}
                {session.workerName || session.workerEmail ? (
                  <span className="mt-1 block truncate text-sm font-semibold text-zinc-700">
                    {session.workerName || session.workerEmail}
                  </span>
                ) : null}
                {session.messages?.length ? (
                  <span className="mt-1 block truncate text-sm font-semibold text-zinc-700">
                    {session.messages[session.messages.length - 1]?.body}
                  </span>
                ) : null}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {active ? (
        <div className="space-y-3 rounded-2xl border-4 border-zinc-950 bg-white p-3">
          <p className="font-black">
            {active.serviceKind} · linkage {active.linkageOk ? "ok" : "no"}
          </p>
          {pendingApplication ? (
            <p className="font-semibold">{dictionary.staff.applicationPending}</p>
          ) : privateActive ? (
            <p className="font-semibold">{dictionary.staff.connectedPrivate}</p>
          ) : null}
          {showAccept ? (
            <button
              type="button"
              onClick={() => void acceptApplication()}
              disabled={accepting}
              className={`group inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-xl border-4 bg-zinc-950 px-4 font-black text-amber-300 disabled:opacity-50 ${iconHoverClass}`}
            >
              <Check className="size-5" strokeWidth={2.5} aria-hidden />
              {dictionary.staff.acceptApplication}
            </button>
          ) : null}
          {showConnect ? (
            <div className="space-y-2 rounded-xl border-4 border-zinc-950 bg-amber-100 p-3">
              <p className="font-black">{dictionary.staff.connectStaff}</p>
              <p className="text-sm font-semibold">{dictionary.staff.connectStaffHint}</p>
              {staffOptions.length === 0 ? (
                <p className="font-bold">{dictionary.staff.noStaffToConnect}</p>
              ) : (
                <div className="flex flex-col gap-2 sm:flex-row">
                  <label className="sr-only" htmlFor="connect-staff">
                    {dictionary.staff.pickStaff}
                  </label>
                  <select
                    id="connect-staff"
                    value={staffId}
                    onChange={(event) => setStaffId(event.target.value)}
                    className="min-h-14 flex-1 rounded-xl border-4 border-zinc-950 bg-white px-3 text-lg font-semibold"
                  >
                    <option value="">{dictionary.staff.pickStaff}</option>
                    {staffOptions.map((person) => {
                      const kind = mapDeskKind(person.deskKind);
                      const kindLabel =
                        kind === "MEDICAL"
                          ? dictionary.visit.medical
                          : kind === "LEGAL"
                            ? dictionary.visit.legal
                            : dictionary.visit.counselor;
                      return (
                        <option key={person.id} value={person.id}>
                          {person.displayName || person.email} · {person.languagePref} · {kindLabel}
                        </option>
                      );
                    })}
                  </select>
                  <button
                    type="button"
                    onClick={() => void connectStaff()}
                    disabled={!staffId || connecting}
                    className={`group inline-flex min-h-14 items-center justify-center gap-2 rounded-xl border-4 bg-zinc-950 px-4 font-black text-amber-300 disabled:opacity-50 ${iconHoverClass}`}
                  >
                    <UserPlus className="size-5" strokeWidth={2.5} aria-hidden />
                    {dictionary.staff.connectStaff}
                  </button>
                </div>
              )}
            </div>
          ) : null}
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
          {canStaffReply ? (
            <div className="flex gap-2">
              <input
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                className="min-h-14 flex-1 rounded-xl border-4 border-zinc-950 px-3 text-lg font-semibold"
              />
              <button
                type="button"
                onClick={() => void send()}
                className={`group inline-flex min-h-14 items-center justify-center gap-2 rounded-xl border-4 bg-zinc-950 px-4 font-black text-amber-300 ${iconHoverClass}`}
              >
                <Send className="size-5" strokeWidth={2.5} aria-hidden />
                {dictionary.chat.send}
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
