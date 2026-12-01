"use client";

import { useLanguage } from "@/components/providers/LanguageProvider";
import { CHECK_IN_MAX_SCORE, CHECK_IN_MIN_SCORE, EXHALE_MS, INHALE_MS } from "@/lib/check-in-score";

export function CheckInScoreGuide() {
  const { dictionary } = useLanguage();
  const c = dictionary.checkIn;

  return (
    <section className="space-y-3 rounded-2xl border-4 border-zinc-950 bg-white p-4 text-zinc-950 shadow-[4px_4px_0_#09090b]">
      <h2 className="text-2xl font-black">{c.scoreGuideTitle}</h2>
      <ol className="list-decimal space-y-2 pl-6 text-base font-bold leading-snug">
        <li>{c.scoreStepItems}</li>
        <li>{c.scoreStepDirect}</li>
        <li>{c.scoreStepInvert}</li>
        <li>{c.scoreStepTotal}</li>
      </ol>
      <div className="overflow-x-auto">
        <table className="w-full border-4 border-zinc-950 text-left text-base font-black">
          <caption className="mb-2 text-left text-lg font-black">{c.stressInvertTitle}</caption>
          <thead className="bg-zinc-950 text-amber-300">
            <tr>
              <th className="border-2 border-zinc-950 px-2 py-2">{c.stressLabel}</th>
              <th className="border-2 border-zinc-950 px-2 py-2">1</th>
              <th className="border-2 border-zinc-950 px-2 py-2">2</th>
              <th className="border-2 border-zinc-950 px-2 py-2">3</th>
              <th className="border-2 border-zinc-950 px-2 py-2">4</th>
              <th className="border-2 border-zinc-950 px-2 py-2">5</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border-2 border-zinc-950 px-2 py-2">{c.pointsWord}</td>
              <td className="border-2 border-zinc-950 px-2 py-2">5</td>
              <td className="border-2 border-zinc-950 px-2 py-2">4</td>
              <td className="border-2 border-zinc-950 px-2 py-2">3</td>
              <td className="border-2 border-zinc-950 px-2 py-2">2</td>
              <td className="border-2 border-zinc-950 px-2 py-2">1</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="text-lg font-black">{c.stressInvertFormula}</p>
      <p className="text-lg font-black">
        {INHALE_MS / 1000}s {c.inhale} · {EXHALE_MS / 1000}s {c.exhale} · 4 {c.breathsWord}
      </p>
      <div className="overflow-x-auto">
        <table className="w-full border-4 border-zinc-950 text-left text-base font-black">
          <caption className="mb-2 text-left text-lg font-black">{c.breathMapTitle}</caption>
          <thead className="bg-zinc-950 text-amber-300">
            <tr>
              <th className="border-2 border-zinc-950 px-2 py-2">{c.breathOutcome}</th>
              <th className="border-2 border-zinc-950 px-2 py-2">{c.stressLabel}</th>
              <th className="border-2 border-zinc-950 px-2 py-2">{c.pointsWord}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border-2 border-zinc-950 px-2 py-2">{c.breathFinished}</td>
              <td className="border-2 border-zinc-950 px-2 py-2">1</td>
              <td className="border-2 border-zinc-950 px-2 py-2">5</td>
            </tr>
            <tr>
              <td className="border-2 border-zinc-950 px-2 py-2">{c.breathMapRow3}</td>
              <td className="border-2 border-zinc-950 px-2 py-2">2</td>
              <td className="border-2 border-zinc-950 px-2 py-2">4</td>
            </tr>
            <tr>
              <td className="border-2 border-zinc-950 px-2 py-2">{c.breathMapRow2}</td>
              <td className="border-2 border-zinc-950 px-2 py-2">3</td>
              <td className="border-2 border-zinc-950 px-2 py-2">3</td>
            </tr>
            <tr>
              <td className="border-2 border-zinc-950 px-2 py-2">{c.breathMapRow1}</td>
              <td className="border-2 border-zinc-950 px-2 py-2">4</td>
              <td className="border-2 border-zinc-950 px-2 py-2">2</td>
            </tr>
            <tr>
              <td className="border-2 border-zinc-950 px-2 py-2">{c.breathMapRow0}</td>
              <td className="border-2 border-zinc-950 px-2 py-2">5</td>
              <td className="border-2 border-zinc-950 px-2 py-2">1</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="text-base font-bold leading-snug">{c.breathMapBody}</p>
      <ul className="space-y-2 text-lg font-black">
        <li className="rounded-xl border-4 border-zinc-950 bg-emerald-700 px-3 py-2 text-white">
          16–{CHECK_IN_MAX_SCORE} · {c.levelOk}
        </li>
        <li className="rounded-xl border-4 border-zinc-950 bg-amber-300 px-3 py-2">
          11–15 · {c.levelRest}
        </li>
        <li className="rounded-xl border-4 border-zinc-950 bg-red-600 px-3 py-2 text-white">
          {CHECK_IN_MIN_SCORE}–10 · {c.levelSupport}
        </li>
      </ul>
      <p className="rounded-xl border-4 border-zinc-950 bg-zinc-100 p-3 text-base font-bold leading-snug">
        {c.scoreOverride}
      </p>
    </section>
  );
}
