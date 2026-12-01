export type CheckInLevel = "ok" | "rest" | "support";

export type CheckInAnswers = {
  moodScore: number;
  stressLevel: number;
  energyScore: number;
  sleepScore: number;
};

export const CHECK_IN_MAX_SCORE = 20;
export const CHECK_IN_MIN_SCORE = 4;
/** Full inhale + exhale pairs the user is asked to finish. */
export const BREATH_TARGET = 4;

/** Completed inhale/exhale pairs → stress 1–5. More finished breaths = calmer. */
export function stressFromBreaths(completedBreaths: number, target = BREATH_TARGET) {
  const done = Math.min(target, Math.max(0, Math.round(completedBreaths)));
  return Math.min(5, Math.max(1, target - done + 1));
}

function clampItem(value: number) {
  return Math.min(5, Math.max(1, Math.round(Number(value) || 3)));
}

/** Higher mood / energy / sleep is better. Higher stress is worse, so invert. */
export function scoreCheckIn(input: CheckInAnswers) {
  const moodScore = clampItem(input.moodScore);
  const stressLevel = clampItem(input.stressLevel);
  const energyScore = clampItem(input.energyScore);
  const sleepScore = clampItem(input.sleepScore);
  const stressPoints = 6 - stressLevel;
  const totalScore = moodScore + stressPoints + energyScore + sleepScore;
  let resultLevel: CheckInLevel = "ok";
  if (totalScore <= 10) resultLevel = "support";
  else if (totalScore <= 15) resultLevel = "rest";
  if (moodScore <= 2 && stressLevel >= 4) resultLevel = "support";
  return {
    moodScore,
    stressLevel,
    energyScore,
    sleepScore,
    stressPoints,
    totalScore,
    maxScore: CHECK_IN_MAX_SCORE,
    resultLevel,
  };
}

export function levelTone(level: CheckInLevel) {
  if (level === "support") return "bg-red-600 text-white";
  if (level === "rest") return "bg-amber-300 text-zinc-950";
  return "bg-emerald-700 text-white";
}
