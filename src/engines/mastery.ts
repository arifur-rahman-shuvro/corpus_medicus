/** Mastery per concept. Rules: docs/architecture/ASSESSMENT_ENGINE.md section 5. */
export type Confidence = 'low' | 'medium' | 'high';
export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export interface Attempt {
  id: string;
  questionId: string;
  questionVersion: number;
  conceptIds: string[];
  difficulty: Difficulty;
  score: number;
  selfRated: boolean;
  confidence?: Confidence | undefined;
  seconds: number;
  mode: 'practice' | 'review' | 'test';
  /** Milliseconds since 1970, as for every stored time. */
  time: number;
}

export type MasteryState = 'not started' | 'learning' | 'weak' | 'needs revision' | 'mastered';
export interface Mastery {
  state: MasteryState;
  estimate: number | null;
  reason: string;
}

export const DAY = 86_400_000;
const weights: Record<Difficulty, number> = { beginner: 1, intermediate: 1.25, advanced: 1.5 };
/** Calendar day in the learner's own time zone. */
export const day = (time: number): string => new Date(time).toLocaleDateString('en-CA');

/** The last 10 attempts, counting only the latest try at a question on any one day. */
export function counted(attempts: readonly Attempt[]): Attempt[] {
  const latest = new Map<string, Attempt>();
  for (const a of [...attempts].sort((x, y) => x.time - y.time)) latest.set(`${a.questionId}|${day(a.time)}`, a);
  return [...latest.values()].sort((x, y) => x.time - y.time).slice(-10);
}

/** `overdueSince` is the oldest due time among this concept's cards. */
export function mastery(attempts: readonly Attempt[], now: number, overdueSince?: number): Mastery {
  const recent = counted(attempts);
  if (!recent.length) return { state: 'not started', estimate: null, reason: 'no answers yet' };

  let sum = 0;
  let total = 0;
  for (const a of recent) {
    const age = Math.max(0, (now - a.time) / DAY);
    const weight = 0.5 ** (age / 30) * weights[a.difficulty] * (a.selfRated ? 0.5 : 1);
    sum += weight * a.score;
    total += weight;
  }
  // Very old answers can underflow to zero weight; fall back to a plain mean.
  const estimate = total > 0 ? sum / total : recent.reduce((s, a) => s + a.score, 0) / recent.length;
  const right = recent.filter((a) => a.score === 1).length;
  const tally = `${right} of ${recent.length} recent answers correct`;
  const say = (state: MasteryState, reason: string): Mastery => ({ state, estimate, reason });

  if (new Set(recent.map((a) => a.questionId)).size < 3) return say('learning', 'fewer than 3 different questions answered');
  if (estimate < 0.6) return say('weak', tally);
  if (overdueSince !== undefined && now - overdueSince > 7 * DAY) return say('needs revision', 'a card is more than 7 days overdue');
  if (now - recent.at(-1)!.time >= 60 * DAY) return say('needs revision', 'not practised for 60 days');
  const days = new Set(recent.filter((a) => a.score === 1).map((a) => day(a.time))).size;
  const sureButWrong = recent.slice(-3).some((a) => a.confidence === 'high' && a.score < 1);
  if (estimate >= 0.85 && days >= 2 && !sureButWrong) return say('mastered', `${tally}, on ${days} separate days`);
  return say('learning', sureButWrong ? `${tally}; a confident answer was wrong` : tally);
}
