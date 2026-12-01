"use client";

import Link from "next/link";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { CHECK_IN_MAX_SCORE, levelTone } from "@/lib/check-in-score";
import { iconHoverClass } from "@/lib/icon-hover";
import type { CheckInLevel, CheckInRecord } from "@/types/support";

function levelLabel(level: CheckInLevel, dictionary: ReturnType<typeof useLanguage>["dictionary"]) {
  if (level === "support") return dictionary.checkIn.levelSupport;
  if (level === "rest") return dictionary.checkIn.levelRest;
  return dictionary.checkIn.levelOk;
}

function levelHint(level: CheckInLevel, dictionary: ReturnType<typeof useLanguage>["dictionary"]) {
  if (level === "support") return dictionary.checkIn.levelSupportHint;
  if (level === "rest") return dictionary.checkIn.levelRestHint;
  return dictionary.checkIn.levelOkHint;
}

export function CheckInResultCard({
  item,
  showHistoryLink = false,
}: {
  item: CheckInRecord;
  showHistoryLink?: boolean;
}) {
  const { dictionary, locale } = useLanguage();
  const level = item.resultLevel;

  return (
    <article
      className={`space-y-2 rounded-2xl border-4 border-zinc-950 p-4 shadow-[4px_4px_0_#09090b] ${levelTone(level)}`}
    >
      <h3 className="text-2xl font-black">{dictionary.checkIn.result}</h3>
      <p className="text-3xl font-black">
        {item.totalScore}/{CHECK_IN_MAX_SCORE} · {levelLabel(level, dictionary)}
      </p>
      <p className="text-base font-bold leading-snug">{levelHint(level, dictionary)}</p>
      <p className="text-sm font-bold">{dictionary.checkIn.howScoreShort}</p>
      <ul className="space-y-1 text-lg font-black">
        <li>
          {dictionary.checkIn.moodLabel}: {item.moodScore}/5
        </li>
        <li>
          {dictionary.checkIn.stressLabel}: {item.stressLevel}/5
        </li>
        <li>
          {dictionary.checkIn.energyLabel}: {item.energyScore}/5
        </li>
        <li>
          {dictionary.checkIn.sleepLabel}: {item.sleepScore}/5
        </li>
      </ul>
      {item.notes ? <p className="text-base font-semibold leading-snug">{item.notes}</p> : null}
      <p className="text-sm font-bold">{new Date(item.createdAt).toLocaleString(locale)}</p>
      {level === "support" ? (
        <div className="grid gap-2 pt-1">
          <Link
            href="/chat?kind=COUNSELOR"
            className={`inline-flex min-h-14 items-center justify-center rounded-xl border-4 border-zinc-950 bg-zinc-950 px-4 text-lg font-black text-amber-300 ${iconHoverClass}`}
          >
            {dictionary.visit.counselor}
          </Link>
          <a
            href="tel:1955"
            className={`inline-flex min-h-14 items-center justify-center rounded-xl border-4 border-zinc-950 bg-white px-4 text-lg font-black text-zinc-950 ${iconHoverClass}`}
          >
            {dictionary.visit.hotline1955}
          </a>
        </div>
      ) : null}
      {showHistoryLink ? (
        <Link
          href="/account/history"
          className={`inline-flex min-h-14 w-full items-center justify-center rounded-xl border-4 border-zinc-950 bg-zinc-950 px-4 text-lg font-black text-amber-300 ${iconHoverClass}`}
        >
          {dictionary.checkIn.openHistory}
        </Link>
      ) : (
        <Link
          href="/check-in"
          className={`inline-flex min-h-14 w-full items-center justify-center rounded-xl border-4 border-zinc-950 bg-zinc-950 px-4 text-lg font-black text-amber-300 ${iconHoverClass}`}
        >
          {dictionary.checkIn.title}
        </Link>
      )}
    </article>
  );
}
