"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CheckInResultCard } from "@/components/check-in/CheckInResultCard";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { CHECK_IN_MAX_SCORE, levelTone, scoreCheckIn } from "@/lib/check-in-score";
import { iconHoverClass } from "@/lib/icon-hover";
import type { CheckInRecord } from "@/types/support";

function ScoreSlider({
  label,
  hint,
  low,
  high,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  low: string;
  high: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block scroll-mt-24 rounded-2xl border-4 border-zinc-950 bg-white p-4 text-zinc-950">
      <span className="text-xl font-black">{label}</span>
      <span className="mt-1 block text-base font-bold">{hint}</span>
      <input
        type="range"
        min={1}
        max={5}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-4 h-8 w-full accent-zinc-950"
      />
      <span className="mt-2 flex justify-between text-sm font-bold">
        <span>1 · {low}</span>
        <span>5 · {high}</span>
      </span>
      <span className="mt-1 block text-3xl font-black">{value}/5</span>
    </label>
  );
}

export function SelfCheck() {
  const { dictionary, locale } = useLanguage();
  const [started, setStarted] = useState(false);
  const [breathing, setBreathing] = useState(false);
  const [step, setStep] = useState(1);
  const [mood, setMood] = useState(3);
  const [stress, setStress] = useState(3);
  const [energy, setEnergy] = useState(3);
  const [sleep, setSleep] = useState(3);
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

  const live = useMemo(
    () =>
      scoreCheckIn({
        moodScore: mood,
        stressLevel: stress,
        energyScore: energy,
        sleepScore: sleep,
      }),
    [mood, stress, energy, sleep],
  );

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
          energyScore: energy,
          sleepScore: sleep,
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
      }
    } finally {
      setSaving(false);
    }
  }

  const liveLevel =
    live.resultLevel === "support"
      ? dictionary.checkIn.levelSupport
      : live.resultLevel === "rest"
        ? dictionary.checkIn.levelRest
        : dictionary.checkIn.levelOk;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-black">{dictionary.checkIn.title}</h1>
      <p className="rounded-2xl border-4 border-zinc-950 bg-white p-4 text-base font-bold leading-snug">
        {dictionary.checkIn.howScore}
      </p>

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

      {saved ? <CheckInResultCard item={saved} showHistoryLink /> : null}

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
          <p className={`rounded-xl border-4 border-zinc-950 px-4 py-3 text-xl font-black ${levelTone(live.resultLevel)}`}>
            {dictionary.checkIn.liveScore}: {live.totalScore}/{CHECK_IN_MAX_SCORE} · {liveLevel}
          </p>
          <p className="font-black">
            {dictionary.checkIn.step} {step}/5
          </p>

          {step === 1 ? (
            <ScoreSlider
              label={dictionary.checkIn.moodLabel}
              hint={dictionary.checkIn.moodHint}
              low={dictionary.checkIn.moodLow}
              high={dictionary.checkIn.moodHigh}
              value={mood}
              onChange={setMood}
            />
          ) : null}
          {step === 2 ? (
            <ScoreSlider
              label={dictionary.checkIn.stressLabel}
              hint={dictionary.checkIn.stressHint}
              low={dictionary.checkIn.stressLow}
              high={dictionary.checkIn.stressHigh}
              value={stress}
              onChange={setStress}
            />
          ) : null}
          {step === 3 ? (
            <ScoreSlider
              label={dictionary.checkIn.energyLabel}
              hint={dictionary.checkIn.energyHint}
              low={dictionary.checkIn.energyLow}
              high={dictionary.checkIn.energyHigh}
              value={energy}
              onChange={setEnergy}
            />
          ) : null}
          {step === 4 ? (
            <ScoreSlider
              label={dictionary.checkIn.sleepLabel}
              hint={dictionary.checkIn.sleepHint}
              low={dictionary.checkIn.sleepLow}
              high={dictionary.checkIn.sleepHigh}
              value={sleep}
              onChange={setSleep}
            />
          ) : null}
          {step === 5 ? (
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
              onClick={() => void save()}
              disabled={saving}
              className={`min-h-16 rounded-xl border-4 border-zinc-950 bg-red-600 text-xl font-black text-white ${iconHoverClass}`}
            >
              {saving ? dictionary.common.loading : dictionary.checkIn.stopCheck}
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
            {step < 5 ? (
              <button
                type="button"
                onClick={() => setStep((value) => value + 1)}
                className={`min-h-16 rounded-xl border-4 border-zinc-950 bg-amber-300 text-xl font-black ${iconHoverClass}`}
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
        <section id="recent" className="scroll-mt-24 space-y-3">
          <h2 className="text-xl font-black">{dictionary.checkIn.recent}</h2>
          {recent.map((item) => (
            <CheckInResultCard key={item.id} item={item} showHistoryLink />
          ))}
        </section>
      ) : null}
    </div>
  );
}
