"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CheckInPointsTable } from "@/components/check-in/CheckInPointsTable";
import { CheckInResultCard } from "@/components/check-in/CheckInResultCard";
import { CheckInScoreGuide } from "@/components/check-in/CheckInScoreGuide";
import { useLanguage } from "@/components/providers/LanguageProvider";
import {
  BREATH_TARGET,
  CHECK_IN_MAX_SCORE,
  levelTone,
  scoreCheckIn,
  stressFromBreaths,
} from "@/lib/check-in-score";
import { iconHoverClass } from "@/lib/icon-hover";
import type { CheckInRecord } from "@/types/support";

function ScoreSlider({
  label,
  hint,
  low,
  high,
  value,
  points,
  pointsNote,
  pointsWord,
  onChange,
}: {
  label: string;
  hint: string;
  low: string;
  high: string;
  value: number;
  points: number;
  pointsNote?: string;
  pointsWord: string;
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
      <span className="mt-2 block text-2xl font-black">
        {value}/5 → {points} {pointsWord}
      </span>
      {pointsNote ? <span className="mt-1 block text-base font-bold">{pointsNote}</span> : null}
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
  const [completedBreaths, setCompletedBreaths] = useState(0);
  const [breathMeasured, setBreathMeasured] = useState(false);
  const [saved, setSaved] = useState<CheckInRecord | null>(null);
  const [recent, setRecent] = useState<CheckInRecord[]>([]);
  const [saving, setSaving] = useState(false);
  const inhaleLabel = dictionary.checkIn.inhale;
  const exhaleLabel = dictionary.checkIn.exhale;
  const completedRef = useRef(0);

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

  function applyBreathScore(cycles: number) {
    const done = Math.min(BREATH_TARGET, Math.max(0, cycles));
    setCompletedBreaths(done);
    setStress(stressFromBreaths(done));
    setBreathMeasured(true);
    setBreathing(false);
    setPhase(dictionary.checkIn.breathDone);
  }

  useEffect(() => {
    if (!breathing) return;
    completedRef.current = 0;
    setCompletedBreaths(0);
    setStress(stressFromBreaths(0));
    setBreathMeasured(false);
    setPhase(inhaleLabel);
    let phaseIsExhale = false;
    const timer = window.setInterval(() => {
      if (!phaseIsExhale) {
        phaseIsExhale = true;
        setPhase(exhaleLabel);
        return;
      }
      phaseIsExhale = false;
      completedRef.current += 1;
      const done = completedRef.current;
      setCompletedBreaths(done);
      setStress(stressFromBreaths(done));
      if (done >= BREATH_TARGET) {
        window.clearInterval(timer);
        applyBreathScore(done);
        return;
      }
      setPhase(inhaleLabel);
    }, 2500);
    return () => window.clearInterval(timer);
    // applyBreathScore uses current dictionary; breathing start is the trigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [breathing, inhaleLabel, exhaleLabel]);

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
          breathCycles: completedBreaths,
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
      <CheckInScoreGuide />

      <section
        id="breathe"
        className="scroll-mt-24 rounded-2xl border-4 border-zinc-950 bg-emerald-800 p-5 text-white shadow-[4px_4px_0_#09090b]"
      >
        <p className="text-lg font-black">{dictionary.checkIn.breatheTitle}</p>
        <p className="mt-2 text-base font-bold">{dictionary.checkIn.breathGoal}</p>
        <div className="mt-4 flex flex-col items-center gap-3">
          <div
            className={`flex size-36 items-center justify-center rounded-full border-4 border-zinc-950 bg-amber-300 text-center text-lg font-black text-zinc-950 ${
              breathing ? "mh-breathe" : ""
            }`}
          >
            {phase || dictionary.checkIn.ready}
          </div>
          <p className="text-xl font-black">
            {dictionary.checkIn.breathProgress}: {breathing ? Math.min(completedBreaths + 1, BREATH_TARGET) : completedBreaths}/{BREATH_TARGET}
          </p>
          {breathMeasured ? (
            <p className="text-center text-lg font-black">
              {completedBreaths}/{BREATH_TARGET} {dictionary.checkIn.breathsWord} → {dictionary.checkIn.stressLabel} {stress}/5 → {live.stressPoints} {dictionary.checkIn.pointsWord}
            </p>
          ) : null}
          <button
            type="button"
            onClick={() => {
              if (breathing) applyBreathScore(completedRef.current);
              else setBreathing(true);
            }}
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
          <CheckInPointsTable
            item={{
              moodScore: mood,
              stressLevel: stress,
              energyScore: energy,
              sleepScore: sleep,
              totalScore: live.totalScore,
              breathCycles: completedBreaths,
            }}
          />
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
              points={live.moodScore}
              pointsWord={dictionary.checkIn.pointsWord}
              onChange={setMood}
            />
          ) : null}
          {step === 2 ? (
            <div className="rounded-2xl border-4 border-zinc-950 bg-white p-4 text-zinc-950">
              <p className="text-xl font-black">{dictionary.checkIn.stressFromBreath}</p>
              <p className="mt-2 text-base font-bold">{dictionary.checkIn.breathMapBody}</p>
              <p className="mt-4 text-2xl font-black">
                {completedBreaths}/{BREATH_TARGET} {dictionary.checkIn.breathsWord} → {dictionary.checkIn.stressLabel} {stress}/5
              </p>
              <p className="mt-1 text-xl font-black">
                6 − {stress} = {live.stressPoints} {dictionary.checkIn.pointsWord}
              </p>
              {!breathMeasured ? (
                <p className="mt-3 text-base font-bold">{dictionary.checkIn.breathNeed}</p>
              ) : null}
            </div>
          ) : null}
          {step === 3 ? (
            <ScoreSlider
              label={dictionary.checkIn.energyLabel}
              hint={dictionary.checkIn.energyHint}
              low={dictionary.checkIn.energyLow}
              high={dictionary.checkIn.energyHigh}
              value={energy}
              points={live.energyScore}
              pointsWord={dictionary.checkIn.pointsWord}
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
              points={live.sleepScore}
              pointsWord={dictionary.checkIn.pointsWord}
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
