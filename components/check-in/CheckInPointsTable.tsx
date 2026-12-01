"use client";

import { useLanguage } from "@/components/providers/LanguageProvider";
import { BREATH_TARGET, CHECK_IN_MAX_SCORE, scoreCheckIn } from "@/lib/check-in-score";
import type { CheckInRecord } from "@/types/support";

export function CheckInPointsTable({
  item,
}: {
  item: Pick<
    CheckInRecord,
    | "moodScore"
    | "stressLevel"
    | "energyScore"
    | "sleepScore"
    | "totalScore"
    | "breathCycles"
    | "breathOutcome"
  >;
}) {
  const { dictionary } = useLanguage();
  const c = dictionary.checkIn;
  const scored = scoreCheckIn(item);

  const rows: {
    label: string;
    answered: number;
    extra?: string;
    points: number;
    math: string;
  }[] = [
    {
      label: c.moodLabel,
      answered: scored.moodScore,
      points: scored.moodScore,
      math: `${scored.moodScore}`,
    },
    {
      label: c.stressLabel,
      answered: scored.stressLevel,
      extra:
        item.breathCycles != null
          ? `${item.breathCycles}/${BREATH_TARGET} ${c.breathsWord}${
              item.breathOutcome === "finished"
                ? ` · ${c.breathFinished}`
                : item.breathOutcome === "difficulty"
                  ? ` · ${c.breathDifficulty}`
                  : ""
            }`
          : undefined,
      points: scored.stressPoints,
      math: `6 − ${scored.stressLevel} = ${scored.stressPoints}`,
    },
    {
      label: c.energyLabel,
      answered: scored.energyScore,
      points: scored.energyScore,
      math: `${scored.energyScore}`,
    },
    {
      label: c.sleepLabel,
      answered: scored.sleepScore,
      points: scored.sleepScore,
      math: `${scored.sleepScore}`,
    },
  ];

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-4 border-zinc-950 bg-white text-left text-zinc-950">
        <caption className="mb-2 text-left text-lg font-black">{c.pointsBreakdown}</caption>
        <thead className="bg-zinc-950 text-amber-300">
          <tr>
            <th className="border-2 border-zinc-950 px-2 py-2 text-base font-black">{c.itemColumn}</th>
            <th className="border-2 border-zinc-950 px-2 py-2 text-base font-black">{c.answeredColumn}</th>
            <th className="border-2 border-zinc-950 px-2 py-2 text-base font-black">{c.pointsWord}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <td className="border-2 border-zinc-950 px-2 py-2 text-base font-black">{row.label}</td>
              <td className="border-2 border-zinc-950 px-2 py-2 text-base font-black">
                {row.answered}/5
                {row.extra ? ` · ${row.extra}` : ""}
              </td>
              <td className="border-2 border-zinc-950 px-2 py-2 text-base font-black">
                {row.points} {c.pointsWord}
                {row.label === c.stressLabel ? ` (${row.math})` : ""}
              </td>
            </tr>
          ))}
          <tr className="bg-zinc-100">
            <td className="border-2 border-zinc-950 px-2 py-2 text-lg font-black" colSpan={2}>
              {c.totalColumn}
            </td>
            <td className="border-2 border-zinc-950 px-2 py-2 text-lg font-black">
              {scored.moodScore} + {scored.stressPoints} + {scored.energyScore} + {scored.sleepScore} ={" "}
              {item.totalScore || scored.totalScore}/{CHECK_IN_MAX_SCORE}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
