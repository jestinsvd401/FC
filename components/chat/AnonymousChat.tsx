"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { isPendingStaffApplication } from "@/lib/chat-rules";
import { isDeskKind, mapDeskKind } from "@/lib/desk";
import { isLocale } from "@/lib/staff-roles";
import type { ChatHistoryItem, ChatMessageRecord, ChatSessionRecord } from "@/types/support";
import { CardSkeleton } from "@/components/ui/Skeleton";

type DirectoryStaff = {
  id: string;
  displayName: string;
  email?: string;
  languagePref: string;
  deskKind: string;
};

function ChatInner() {
  const { dictionary, locale, setLocale } = useLanguage();
  const params = useSearchParams();
  const langParam = params.get("lang");
  const kindParam = params.get("kind");
  const sessionParam = params.get("session");
  const language = isLocale(langParam) ? langParam : locale;
  const kind = isDeskKind(kindParam) ? kindParam : "COUNSELOR";
  const [session, setSession] = useState<ChatSessionRecord | null>(null);
  const [messages, setMessages] = useState<ChatMessageRecord[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [staffOptions, setStaffOptions] = useState<DirectoryStaff[]>([]);
  const [staffId, setStaffId] = useState("");
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    setLocale(language);
  }, [language, setLocale]);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/auth/me")
      .then((response) => (response.ok ? response.json() : null))
      .then(async (data: { item?: { role?: string } } | null) => {
        if (data?.item?.role !== "WORKER") {
          if (!sessionParam) return;
          const loaded = await fetch(`/api/chat/sessions?id=${encodeURIComponent(sessionParam)}`).then(
            (response) => (response.ok ? (response.json() as Promise<{ session?: ChatSessionRecord }>) : null),
          );
          if (!cancelled && loaded?.session) setSession(loaded.session);
          return;
        }
        setRegistered(true);
        void fetch("/api/staff/directory")
          .then((response) => (response.ok ? response.json() : null))
          .then((payload: { items?: DirectoryStaff[] } | null) => {
            if (!cancelled) setStaffOptions(payload?.items ?? []);
          })
          .catch(() => undefined);
        setBusy(true);
        try {
          const history = await fetch("/api/account/chats").then((response) =>
            response.ok ? (response.json() as Promise<{ items?: ChatHistoryItem[] }>) : { items: [] },
          );
          const items = history.items ?? [];
          const exact = sessionParam ? items.find((item) => item.id === sessionParam) : undefined;
          const matching = items.find(
            (item) => item.language === language && mapDeskKind(item.serviceKind) === kind,
          );
          const existing = exact ?? matching;
          if (cancelled) return;
          if (existing) {
            setSession(existing);
            setMessages(existing.messages ?? []);
            return;
          }
          // A foreign ?session= id must not spawn a new thread. Start one only when
          // the user opened chat without pointing at a specific session.
          if (sessionParam) return;
          const created = await fetch("/api/chat/sessions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ language, kind }),
          }).then((response) =>
            response.ok ? (response.json() as Promise<{ session?: ChatSessionRecord }>) : null,
          );
          if (!cancelled && created?.session) setSession(created.session);
        } finally {
          if (!cancelled) setBusy(false);
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [language, kind, sessionParam]);

  useEffect(() => {
    if (!session) return;
    const tick = () => {
      void fetch(`/api/chat/sessions?id=${encodeURIComponent(session.id)}`)
        .then((response) =>
          response.ok ? (response.json() as Promise<{ session?: ChatSessionRecord }>) : null,
        )
        .then((data) => {
          if (data?.session) setSession(data.session);
        })
        .catch(() => undefined);
      void fetch(`/api/chat/messages?sessionId=${encodeURIComponent(session.id)}`)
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
  }, [session?.id]);

  async function requestSession() {
    setBusy(true);
    try {
      const created = await fetch("/api/chat/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language, kind }),
      }).then((response) => response.json() as Promise<{ session: ChatSessionRecord }>);
      setSession(created.session);
    } finally {
      setBusy(false);
    }
  }

  async function applyToStaff() {
    if (!staffId) return;
    setApplying(true);
    try {
      const created = await fetch("/api/chat/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language, kind, staffId }),
      }).then((response) => response.json() as Promise<{ session?: ChatSessionRecord }>);
      if (created.session) {
        setSession(created.session);
        setMessages([]);
      }
    } finally {
      setApplying(false);
    }
  }

  async function send() {
    if (!session || !draft.trim()) return;
    const text = draft.trim();
    setDraft("");
    await fetch("/api/chat/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId: session.id, body: text }),
    });
    const data = await fetch(`/api/chat/messages?sessionId=${encodeURIComponent(session.id)}`).then(
      (response) =>
        response.ok ? (response.json() as Promise<{ messages?: ChatMessageRecord[] }>) : null,
    );
    if (data?.messages) setMessages(data.messages);
  }

  const connected = session?.status === "ACTIVE" && session.linkageOk;
  const pendingApply = session ? isPendingStaffApplication(session) : false;
  const canMessage = Boolean(session);
  const matchingStaff = useMemo(() => {
    const rank = (person: DirectoryStaff) => {
      const desk = mapDeskKind(person.deskKind) === kind ? 0 : 1;
      const lang = person.languagePref === language ? 0 : 1;
      return desk * 2 + lang;
    };
    return [...staffOptions].sort((a, b) => rank(a) - rank(b) || a.displayName.localeCompare(b.displayName));
  }, [staffOptions, kind, language]);

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-black">{dictionary.chat.title}</h1>
      <p className="text-lg font-semibold">
        {registered ? dictionary.staff.userAccountHint : dictionary.chat.anonymousNote}
      </p>
      <p className="rounded-2xl border-4 border-zinc-950 bg-zinc-950 p-4 text-base font-bold text-amber-300">
        {kind === "MEDICAL"
          ? dictionary.visit.medical
          : kind === "LEGAL"
            ? dictionary.visit.legal
            : dictionary.visit.counselor}{" "}
        · {language}
      </p>

      {registered ? (
        <div className="space-y-2 rounded-2xl border-4 border-zinc-950 bg-amber-100 p-3">
          <p className="font-black">{dictionary.staff.applyStaff}</p>
          <p className="text-sm font-semibold">{dictionary.staff.applyStaffHint}</p>
          {matchingStaff.length === 0 ? (
            <p className="font-bold">{dictionary.staff.noStaffToApply}</p>
          ) : (
            <div className="flex flex-col gap-2 sm:flex-row">
              <label className="sr-only" htmlFor="apply-staff">
                {dictionary.staff.pickStaff}
              </label>
              <select
                id="apply-staff"
                value={staffId}
                onChange={(event) => setStaffId(event.target.value)}
                className="min-h-14 flex-1 rounded-xl border-4 border-zinc-950 bg-white px-3 text-lg font-semibold"
              >
                <option value="">{dictionary.staff.pickStaff}</option>
                {matchingStaff.map((person) => {
                  const desk = mapDeskKind(person.deskKind);
                  const kindLabel =
                    desk === "MEDICAL"
                      ? dictionary.visit.medical
                      : desk === "LEGAL"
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
                onClick={() => void applyToStaff()}
                disabled={!staffId || applying}
                className="min-h-14 rounded-xl border-4 border-zinc-950 bg-zinc-950 px-4 font-black text-amber-300 disabled:opacity-50"
              >
                {dictionary.staff.applyStaff}
              </button>
            </div>
          )}
        </div>
      ) : null}

      {!session ? (
        <button
          type="button"
          onClick={() => void requestSession()}
          disabled={busy}
          className="min-h-16 w-full rounded-2xl border-4 border-zinc-950 bg-blue-800 text-xl font-black text-white"
        >
          {busy ? dictionary.common.loading : dictionary.chat.request}
        </button>
      ) : (
        <>
          <p className="inline-block rounded-xl border-4 border-zinc-950 bg-zinc-950 px-3 py-2 font-black text-amber-300">
            {connected ? dictionary.chat.connected : dictionary.chat.pending}
          </p>
          <p className="font-semibold">
            {pendingApply
              ? dictionary.staff.applicationPending
              : connected
                ? `${dictionary.chat.linkedTo} ${session.volunteerAlias}`
                : dictionary.chat.waiting}
          </p>
          <ul className="text-sm font-bold">
            <li>
              {dictionary.chat.langMatch}: {session.languageMatch ? "yes" : "no"}
            </li>
            <li>
              {dictionary.chat.admittedMatch}: {session.admittedMatch ? "yes" : "no"}
            </li>
            <li>
              {dictionary.chat.kindMatch}: {session.kindMatch ? "yes" : "no"}
            </li>
          </ul>
          {canMessage ? (
            <div className="space-y-3">
              {!connected ? <p className="font-bold">{dictionary.chat.noStaff}</p> : null}
              <ul className="min-h-48 space-y-2 rounded-2xl border-4 border-zinc-950 bg-white p-3">
                {messages.length === 0 ? (
                  <li className="font-bold text-zinc-700">{session.volunteerAlias}</li>
                ) : null}
                {messages.map((message) => (
                  <li
                    key={message.id}
                    className={`max-w-[90%] rounded-xl border-4 border-zinc-950 px-3 py-2 font-bold ${
                      message.from === "visitor"
                        ? "ml-auto bg-blue-800 text-white"
                        : "bg-amber-300 text-zinc-950"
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
                  placeholder={dictionary.chat.placeholder}
                  className="min-h-14 flex-1 rounded-xl border-4 border-zinc-950 px-3 text-lg font-semibold"
                  onKeyDown={(event) => {
                    if (event.key === "Enter") void send();
                  }}
                />
                <button
                  type="button"
                  onClick={() => void send()}
                  className="min-h-14 min-w-24 rounded-xl border-4 border-zinc-950 bg-zinc-950 px-4 text-lg font-black text-amber-300"
                >
                  {dictionary.chat.send}
                </button>
              </div>
            </div>
          ) : (
            <p className="font-bold">{dictionary.chat.noStaff}</p>
          )}
        </>
      )}
    </div>
  );
}

export function AnonymousChat() {
  return (
    <Suspense fallback={<CardSkeleton />}>
      <ChatInner />
    </Suspense>
  );
}
