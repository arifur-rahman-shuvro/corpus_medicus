/** Custom tests: docs/architecture/ASSESSMENT_ENGINE.md section 3. */
import type { Question } from '../core/content/questions';
import { score, shuffle, type Response } from './assessment';
import type { Attempt } from './mastery';

export interface PoolItem {
  question: Question;
  subjects: string[];
  topics: string[];
}

/** Empty text means "any". */
export interface Criteria {
  subject: string;
  topic: string;
  difficulty: string;
  format: string;
  which: 'all' | 'wrong' | 'weak';
}
export const anything: Criteria = { subject: '', topic: '', difficulty: '', format: '', which: 'all' };

/** Questions whose most recent answer was not fully right. */
export function previouslyWrong(attempts: readonly Attempt[]): Set<string> {
  const latest = new Map<string, number>();
  for (const a of [...attempts].sort((x, y) => x.time - y.time)) latest.set(a.questionId, a.score);
  return new Set([...latest].filter(([, s]) => s < 1).map(([id]) => id));
}

export function filterPool(pool: readonly PoolItem[], c: Criteria, wrong: ReadonlySet<string>, weakConcepts: ReadonlySet<string>): PoolItem[] {
  return pool.filter(
    ({ question: q, subjects, topics }) =>
      (!c.subject || subjects.includes(c.subject)) &&
      (!c.topic || topics.includes(c.topic)) &&
      (!c.difficulty || q.difficulty === c.difficulty) &&
      (!c.format || q.format === c.format) &&
      (c.which !== 'wrong' || wrong.has(q.id)) &&
      (c.which !== 'weak' || q.conceptIds.some((id) => weakConcepts.has(id))),
  );
}

/** A mixed selection that the same seed always repeats. */
export const build = (pool: readonly PoolItem[], count: number, seed: number): string[] =>
  shuffle(pool.map((p) => p.question.id).sort(), seed).slice(0, Math.max(0, count));

export interface Sitting {
  seed: number;
  ids: string[];
  /** Question versions when the test was built. */
  versions: Record<string, number>;
  answers: Record<string, Response>;
  at: number;
  elapsed: number;
  /** Milliseconds allowed; 0 is no limit. */
  limit: number;
  atEnd: boolean;
}

export const start = (seed: number, ids: string[], questions: ReadonlyMap<string, Question>, limit: number, atEnd: boolean): Sitting => ({
  seed, ids, limit, atEnd: atEnd || limit > 0, answers: {}, at: 0, elapsed: 0,
  versions: Object.fromEntries(ids.map((id) => [id, questions.get(id)!.version])),
});

/** A saved test, without questions that have since changed or gone; undefined when nothing usable is left. */
export function restore(text: string, questions: ReadonlyMap<string, Question>): Sitting | undefined {
  try {
    const s = JSON.parse(text) as Sitting;
    const ids = s.ids.filter((id) => questions.get(id)?.version === s.versions[id]);
    if (!ids.length) return undefined;
    const answers = Object.fromEntries(Object.entries(s.answers).filter(([id]) => ids.includes(id)));
    return { ...s, ids, answers, at: Math.min(s.at, ids.length - 1) };
  } catch {
    return undefined;
  }
}

export function results(sitting: Sitting, questions: ReadonlyMap<string, Question>) {
  let total = 0;
  let selfRated = 0;
  let answered = 0;
  for (const id of sitting.ids) {
    const response = sitting.answers[id];
    if (!response) continue;
    const marked = score(questions.get(id)!, response);
    total += marked.score;
    answered += 1;
    if (marked.selfRated) selfRated += 1;
  }
  return { percent: Math.round((total / sitting.ids.length) * 100), answered, selfRated, total: sitting.ids.length };
}

export const clock = (milliseconds: number): string => {
  const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
};
