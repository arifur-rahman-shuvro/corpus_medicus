import type { Decision } from '../core/content/cases';

/** Same rules as the assessment engine: all or nothing for one answer; right minus wrong for several. */
export function scoreDecision(decision: Decision, picks: string[]): number {
  const correct = decision.options.filter((o) => o.correct).map((o) => o.id);
  const chosen = [...new Set(picks)];
  const right = chosen.filter((p) => correct.includes(p)).length;
  if (!decision.multiple) return chosen.length === 1 && right === 1 ? 1 : 0;
  return Math.max(0, right - (chosen.length - right)) / correct.length;
}
