/** Deterministic scoring. Rules: docs/architecture/ASSESSMENT_ENGINE.md section 2. Scores run 0 to 1. */
import type { Question } from '../core/content/questions.ts';

export type Rating = 'again' | 'hard' | 'good' | 'easy';

export type Response =
  | { kind: 'truth'; values: Record<string, boolean> }
  | { kind: 'choice'; value: string }
  | { kind: 'choices'; values: string[] }
  | { kind: 'placement'; values: Record<string, string> }
  | { kind: 'blanks'; values: Record<string, string> }
  | { kind: 'order'; values: string[] }
  | { kind: 'self'; value: 0 | 0.5 | 1 }
  | { kind: 'card'; value: Rating };

export interface Result {
  score: number;
  /** True when the learner judged the answer; the app did not mark it. */
  selfRated: boolean;
  /** Right or wrong for each statement, pair, blank or option. */
  parts: Record<string, boolean>;
}

export const normalise = (value: string): string => value.trim().replace(/\s+/g, ' ').toLocaleLowerCase('en');

const fraction = (parts: Record<string, boolean>): number => {
  const all = Object.values(parts);
  return all.filter(Boolean).length / all.length;
};

function expect<K extends Response['kind']>(response: Response, kind: K): Extract<Response, { kind: K }> {
  if (response.kind !== kind) throw new Error(`expected a "${kind}" response, got "${response.kind}"`);
  return response as Extract<Response, { kind: K }>;
}

const marked = (score: number, parts: Record<string, boolean> = {}): Result => ({ score, selfRated: false, parts });

export function score(question: Question, response: Response): Result {
  switch (question.format) {
    case 'mcq': {
      const { values } = expect(response, 'truth');
      const parts = Object.fromEntries(question.statements.map((s) => [s.id, values[s.id] === s.answer]));
      return marked(fraction(parts), parts);
    }
    case 'single-best-answer':
    case 'clinical-vignette':
    case 'graph-interpretation':
    case 'image-identification':
      return marked(expect(response, 'choice').value === question.answer ? 1 : 0);
    case 'multiple-response': {
      const picks = [...new Set(expect(response, 'choices').values)];
      const right = picks.filter((p) => question.answers.includes(p)).length;
      const wrong = picks.length - right;
      const parts = Object.fromEntries(
        question.options.map((o) => [o.id, picks.includes(o.id) === question.answers.includes(o.id)]),
      );
      return marked(Math.max(0, right - wrong) / question.answers.length, parts);
    }
    case 'anatomy-labelling':
    case 'matching':
    case 'drag-and-drop': {
      const { values } = expect(response, 'placement');
      const parts = Object.fromEntries(question.pairs.map((p) => [p.id, values[p.id] === p.answer]));
      return marked(fraction(parts), parts);
    }
    case 'fill-blank': {
      const { values } = expect(response, 'blanks');
      const parts = Object.fromEntries(
        question.blanks.map((b) => [b.id, b.accept.map(normalise).includes(normalise(values[b.id] ?? ''))]),
      );
      return marked(fraction(parts), parts);
    }
    case 'pathway-ordering': {
      const { values } = expect(response, 'order');
      const correct = question.items.map((i) => i.id);
      const followed = correct.slice(1).filter((item, i) => {
        const at = values.indexOf(correct[i]!);
        return at >= 0 && values[at + 1] === item;
      });
      return marked(followed.length / (correct.length - 1));
    }
    case 'short-answer':
    case 'viva':
      return { score: expect(response, 'self').value, selfRated: true, parts: {} };
    case 'flashcard': {
      const rating = expect(response, 'card').value;
      return { score: rating === 'again' ? 0 : rating === 'hard' ? 0.5 : 1, selfRated: true, parts: {} };
    }
  }
}

/** Seeded Fisher–Yates, so a test can be reproduced. */
export function shuffle<T>(items: readonly T[], seed: number): T[] {
  let state = seed >>> 0;
  const random = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/** A starting order for ordering questions that is never already correct. */
export function scrambled<T>(items: readonly T[], seed: number): T[] {
  const out = shuffle(items, seed);
  if (out.every((item, i) => item === items[i])) out.push(out.shift()!);
  return out;
}

export function move<T>(items: readonly T[], from: number, step: -1 | 1): T[] {
  const to = from + step;
  const out = [...items];
  if (from < 0 || from >= out.length || to < 0 || to >= out.length) return out;
  [out[from], out[to]] = [out[to]!, out[from]!];
  return out;
}
