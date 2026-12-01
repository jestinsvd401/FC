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
export const INHALE_MS = 4000;
export const EXHALE_MS = 6000;

export type BreathOutcome = "finished" | "difficulty";

export type BreathSession = {
  fullCycles: number;
  stoppedEarly: boolean;
  midCycle: boolean;
  phaseHeldMs: number;
  phaseTargetMs: number;
};

/** Timed 4s inhale / 6s exhale × 4. Finished at target = calm; early Stop or short phase = higher stress. */
export function stressFromTimedBreaths(session: BreathSession) {
  const full = Math.min(BREATH_TARGET, Math.max(0, session.fullCycles));
  const phaseFrac = Math.min(1, Math.max(0, session.phaseHeldMs / Math.max(1, session.phaseTargetMs)));
  const shortPhase = session.midCycle && phaseFrac < 0.8;
  if (!session.stoppedEarly && full >= BREATH_TARGET) {
    return { stress: 1, outcome: "finished" as BreathOutcome, quality: 1, shortPhase: false };
  }
  const units = full + (session.midCycle ? phaseFrac * 0.5 : 0);
  let stress = 5;
  if (units >= 3.5) stress = 2;
  else if (units >= 2.5) stress = 3;
  else if (units >= 1.5) stress = 4;
  else stress = 5;
  if (shortPhase) stress = Math.min(5, stress + 1);
  return {
    stress,
    outcome: "difficulty" as BreathOutcome,
    quality: units / BREATH_TARGET,
    shortPhase,
  };
}

/** @deprecated pair-count helper kept for old rows */
export function stressFromBreaths(completedBreaths: number, target = BREATH_TARGET) {
  return stressFromTimedBreaths({
    fullCycles: completedBreaths,
    stoppedEarly: completedBreaths < target,
    midCycle: false,
    phaseHeldMs: 0,
    phaseTargetMs: INHALE_MS,
  }).stress;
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
