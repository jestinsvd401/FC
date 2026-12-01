"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { iconHoverClass } from "@/lib/icon-hover";
import type { CheckInRecord } from "@/types/support";

export function SelfCheck() {
  const { dictionary, locale } = useLanguage();
  const [started, setStarted] = useState(false);
  const [breathing, setBreathing] = useState(false);
  const [step, setStep] = useState(1);
  const [mood, setMood] = useState(3);
  const [stress, setStress] = useState(3);
  const [notes, setNotes] = useState("");
  const [phase, setPhase] = useState("");
  const [saved, setSaved] = useState<CheckInRecord | null>(null);
  const [recent, setRecent] = useState<CheckInRecord[]>([]);
  const [saving, setSaving] = useState(false);
  const labelsRef = useRef([
    dictionary.checkIn.inhale,
    dictionary.checkIn.hold,
    dictionary.checkIn.exhale,
  ]);
  labelsRef.current = [
    dictionary.checkIn.inhale,
    dictionary.checkIn.hold,
    dictionary.checkIn.exhale,
  ];

  useEffect(() => {
    if (!breathing) return;
    let i = 0;
    setPhase(labelsRef.current[0]);
    const timer = window.setInterval(() => {
      i = (i + 1) % 3;
      setPhase(labelsRef.current[i]);
    }, 2666);
    return () => window.clearInterval(timer);
  }, [breathing]);

  useEffect(() => {
    if (!breathing) setPhase(dictionary.checkIn.ready);
  }, [breathing, dictionary.checkIn.ready]);

  useEffect(() => {
    fetch("/api/check-ins")
      .then((response) => response.json() as Promise<{ checkIns: CheckInRecord[] }>)
      .then((data) => setRecent(data.checkIns ?? []))
      .catch(() => undefined);
  }, [saved]);

  async function save() {
    setSaving(true);
    try {
      const response = await fetch("/api/check-ins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          moodScore: mood,
          stressLevel: stress,
          notes,
          language: locale,
        }),
      });
      const data = (await response.json()) as { checkIn?: CheckInRecord };
      if (data.checkIn) {
        setSaved(data.checkIn);
        setRecent((prev) => [data.checkIn!, ...prev.filter((item) => item.id !== data.checkIn!.id)]);
        setStarted(false);
        setStep(1);
        setMood(3);
        setStress(3);
        setNotes("");
      }
    } finally {
      setSaving(false);
    }
  }

  function stopCheck() {
    setStarted(false);
    setStep(1);
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-black">{dictionary.checkIn.title}</h1>

      <section
        id="breathe"
        className="scroll-mt-24 rounded-2xl border-4 border-zinc-950 bg-emerald-800 p-5 text-white shadow-[4px_4px_0_#09090b]"
      >
        <p className="text-lg font-black">{dictionary.checkIn.breatheTitle}</p>
        <div className="mt-4 flex flex-col items-center gap-3">
          <div
            className={`flex size-36 items-center justify-center rounded-full border-4 border-zinc-950 bg-amber-300 text-center text-lg font-black text-zinc-950 ${
              breathing ? "mh-breathe" : ""
            }`}
          >
            {phase || dictionary.checkIn.ready}
          </div>
          <button
            type="button"
            onClick={() => setBreathing((value) => !value)}
            className={`min-h-16 w-full max-w-sm rounded-xl border-4 border-zinc-950 px-4 text-xl font-black ${
              breathing ? "bg-red-600 text-white" : "bg-amber-300 text-zinc-950"
            } ${iconHoverClass}`}
          >
            {breathing ? dictionary.checkIn.stopBreathing : dictionary.checkIn.startBreathing}
          </button>
        </div>
      </section>

      {saved ? (
        <section
          id="result"
          className="scroll-mt-24 rounded-2xl border-4 border-zinc-950 bg-amber-300 p-5 text-zinc-950 shadow-[4px_4px_0_#09090b]"
        >
          <h2 className="text-2xl font-black">{dictionary.checkIn.result}</h2>
          <p className="mt-1 text-base font-bold">{dictionary.checkIn.resultHint}</p>
          <p className="mt-4 text-xl font-black">
            {dictionary.checkIn.moodLabel}: {saved.moodScore}/5
          </p>
          <p className="text-xl font-black">
            {dictionary.checkIn.stressLabel}: {saved.stressLevel}/5
          </p>
          {saved.notes ? <p className="mt-2 text-lg font-semibold leading-snug">{saved.notes}</p> : null}
          <p className="mt-2 text-sm font-bold">
            {new Date(saved.createdAt).toLocaleString(locale)}
          </p>
          <Link
            href="/account/history"
            className={`mt-4 inline-flex min-h-14 w-full items-center justify-center rounded-xl border-4 border-zinc-950 bg-zinc-950 px-4 text-lg font-black text-amber-300 ${iconHoverClass}`}
          >
            {dictionary.checkIn.openHistory}
          </Link>
        </section>
      ) : null}

      {!started ? (
        <button
          type="button"
          onClick={() => {
            setStarted(true);
            setSaved(null);
            setStep(1);
          }}
          className={`min-h-16 w-full rounded-xl border-4 border-zinc-950 bg-emerald-700 px-4 text-2xl font-black text-white ${iconHoverClass}`}
        >
          {dictionary.checkIn.startCheck}
        </button>
      ) : (
        <>
          <p className="font-black">
            {dictionary.checkIn.step} {step}/3
          </p>

          {step === 1 ? (
            <label id="mood" className="block scroll-mt-24 rounded-2xl border-4 border-zinc-950 bg-white p-4">
              <span className="text-xl font-black">{dictionary.checkIn.moodLabel}</span>
              <input
                type="range"
                min={1}
                max={5}
                value={mood}
                onChange={(event) => setMood(Number(event.target.value))}
                className="mt-4 h-8 w-full accent-zinc-950"
              />
              <span className="mt-2 block text-3xl font-black">{mood}</span>
            </label>
          ) : null}

          {step === 2 ? (
            <label className="block rounded-2xl border-4 border-zinc-950 bg-white p-4">
              <span className="text-xl font-black">{dictionary.checkIn.stressLabel}</span>
              <input
                type="range"
                min={1}
                max={5}
                value={stress}
                onChange={(event) => setStress(Number(event.target.value))}
                className="mt-4 h-8 w-full accent-red-600"
              />
              <span className="mt-2 block text-3xl font-black">{stress}</span>
            </label>
          ) : null}

          {step === 3 ? (
            <label className="block rounded-2xl border-4 border-zinc-950 bg-white p-4">
              <span className="text-xl font-black">{dictionary.checkIn.journalPrompt}</span>
              <textarea
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder={dictionary.checkIn.journalPlaceholder}
                className="mt-3 min-h-32 w-full rounded-xl border-4 border-zinc-950 p-3 text-lg font-semibold"
              />
            </label>
          ) : null}

          <div className="grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={stopCheck}
              className={`min-h-16 rounded-xl border-4 border-zinc-950 bg-red-600 text-xl font-black text-white ${iconHoverClass}`}
            >
              {dictionary.checkIn.stopCheck}
            </button>
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((value) => value - 1)}
                className="min-h-16 rounded-xl border-4 border-zinc-950 bg-white text-xl font-black"
              >
                {dictionary.checkIn.back}
              </button>
            ) : null}
            {step < 3 ? (
              <button
                type="button"
                onClick={() => setStep((value) => value + 1)}
                className={`min-h-16 rounded-xl border-4 border-zinc-950 bg-amber-300 text-xl font-black ${
                  step === 1 ? "sm:col-span-1" : ""
                } ${iconHoverClass}`}
              >
                {dictionary.checkIn.next}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void save()}
                disabled={saving}
                className={`min-h-16 rounded-xl border-4 border-zinc-950 bg-emerald-700 text-xl font-black text-white ${iconHoverClass}`}
              >
                {saving ? dictionary.common.loading : dictionary.checkIn.save}
              </button>
            )}
          </div>
        </>
      )}

      {recent.length > 0 ? (
        <section id="recent" className="scroll-mt-24 space-y-2">
          <h2 className="text-xl font-black">{dictionary.checkIn.recent}</h2>
          <ul className="space-y-2">
            {recent.map((item) => (
              <li
                key={item.id}
                className="rounded-xl border-4 border-zinc-950 bg-white p-3 font-bold"
              >
                <p className="text-lg font-black">
                  {dictionary.checkIn.moodLabel} {item.moodScore} · {dictionary.checkIn.stressLabel}{" "}
                  {item.stressLevel}
                </p>
                {item.notes ? <p className="mt-1 text-base font-semibold">{item.notes}</p> : null}
                <p className="mt-1 text-sm font-bold">
                  {new Date(item.createdAt).toLocaleString(locale)}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
