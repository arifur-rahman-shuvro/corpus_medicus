import { describe, expect, it } from 'vitest';
import { questionSchema, type Question } from '../../src/core/content/questions';
import { publishedTopics } from '../../src/core/content/schema';
import cooling from '../../src/demo/demo-cooling.sim';
import { links, questions } from '../../src/demo/data';
import { move, normalise, score, scrambled, shuffle, type Response } from '../../src/engines/assessment';
import { format, scale, ticks } from '../../src/engines/chart';
import { neighbours, prerequisitePath, type Edge } from '../../src/engines/graph';
import { defaults, direction, evaluate, verify, type Simulation } from '../../src/engines/simulation';

const q = <F extends Question['format']>(format: F) =>
  questions.find((x) => x.format === format) as Extract<Question, { format: F }>;
const mark = (format: Question['format'], response: Response) => score(q(format), response).score;

describe('assessment', () => {
  it('has a valid demo question for all 14 formats', () => {
    for (const question of questions) expect(questionSchema.safeParse(question).success, question.id).toBe(true);
    expect(new Set(questions.map((x) => x.format)).size).toBe(14);
  });
  it('rejects an answer that is not an option, and repeated answers', () => {
    expect(questionSchema.safeParse({ ...q('single-best-answer'), answer: 'nine' }).success).toBe(false);
    expect(questionSchema.safeParse({ ...q('multiple-response'), answers: ['two', 'two'] }).success).toBe(false);
  });
  it('scores true/false sets by the fraction correct', () => {
    expect(mark('mcq', { kind: 'truth', values: { a: true, b: false } })).toBe(1);
    expect(mark('mcq', { kind: 'truth', values: { a: true } })).toBe(0.5);
  });
  it('scores single answers as all or nothing', () => {
    for (const format of ['single-best-answer', 'clinical-vignette', 'graph-interpretation', 'image-identification'] as const) {
      expect(mark(format, { kind: 'choice', value: q(format).answer })).toBe(1);
      expect(mark(format, { kind: 'choice', value: 'nope' })).toBe(0);
    }
  });
  it('takes wrong picks off multiple response, never below zero', () => {
    const pick = (...values: string[]) => mark('multiple-response', { kind: 'choices', values });
    expect(pick('two', 'eight')).toBe(1);
    expect(pick('two', 'two')).toBe(0.5);
    expect(pick('two', 'eight', 'three')).toBe(0.5);
    expect(pick('three')).toBe(0);
  });
  it('scores placements by the fraction placed', () => {
    for (const format of ['anatomy-labelling', 'matching', 'drag-and-drop'] as const) {
      const all = Object.fromEntries(q(format).pairs.map((p) => [p.id, p.answer]));
      expect(mark(format, { kind: 'placement', values: all })).toBe(1);
      expect(mark(format, { kind: 'placement', values: {} })).toBe(0);
    }
  });
  it('ignores case and spacing in blanks', () => {
    expect(mark('fill-blank', { kind: 'blanks', values: { days: '  SEVEN ' } })).toBe(1);
    expect(mark('fill-blank', { kind: 'blanks', values: {} })).toBe(0);
    expect(normalise(' A   b ')).toBe('a b');
  });
  it('scores ordering by adjacent pairs', () => {
    const order = (...values: string[]) => mark('pathway-ordering', { kind: 'order', values });
    expect(order('mon', 'tue', 'wed', 'thu')).toBe(1);
    expect(order('wed', 'thu', 'mon', 'tue')).toBeCloseTo(2 / 3);
    expect(order('thu', 'wed', 'tue', 'mon')).toBe(0);
    expect(order()).toBe(0);
  });
  it('labels self-rated scores', () => {
    for (const format of ['short-answer', 'viva'] as const) {
      expect(score(q(format), { kind: 'self', value: 0.5 })).toMatchObject({ score: 0.5, selfRated: true });
    }
    const card = (value: 'again' | 'hard' | 'good' | 'easy') => score(q('flashcard'), { kind: 'card', value });
    expect([card('again'), card('hard'), card('good'), card('easy')].map((r) => r.score)).toEqual([0, 0.5, 1, 1]);
    expect(card('easy').selfRated).toBe(true);
  });
  it('refuses the wrong kind of response', () => {
    expect(() => score(q('flashcard'), { kind: 'choice', value: 'a' })).toThrow(/expected a "card"/);
  });
  it('shuffles repeatably and never starts solved', () => {
    const items = [1, 2, 3, 4];
    expect(shuffle(items, 7)).toEqual(shuffle(items, 7));
    for (let seed = 0; seed < 200; seed++) expect(scrambled(items, seed)).not.toEqual(items);
    expect(move(items, 1, -1)).toEqual([2, 1, 3, 4]);
    expect(move(items, 0, -1)).toEqual(items);
  });
});

describe('simulation', () => {
  it('passes its own test cases', () => expect(verify(cooling)).toEqual([]));
  it('refuses values out of range or missing', () => {
    expect(evaluate(cooling, { ...defaults(cooling), start: 200 })).toMatchObject({ ok: false });
    expect(evaluate(cooling, { room: 20 })).toMatchObject({ ok: false });
  });
  it('never graphs a non-finite result', () => {
    const broken: Simulation = { ...cooling, curve: () => Number.NaN };
    expect(evaluate(broken, defaults(cooling))).toMatchObject({ ok: false });
  });
  it('flags values outside the usual range', () => {
    const sim: Simulation = {
      ...cooling,
      inputs: cooling.inputs.map((i) => ({ ...i, usual: { low: i.default, high: i.default, source: 'test' } })),
    };
    expect(evaluate(sim, { ...defaults(sim), room: 30 })).toMatchObject({ ok: true, unusual: ['Room temperature'] });
  });
  it('moves the right way and settles at the boundary', () => {
    const at = (k: number) => cooling.run({ start: 80, room: 20, k })['after10']!;
    expect(direction(at(0.05), at(0.1))).toBe('lower');
    expect(direction(at(0.1), at(0.05))).toBe('higher');
    expect(direction(1, 1)).toBe('same');
    expect(cooling.curve({ start: 80, room: 20, k: 0.2 }, 1000)).toBeCloseTo(20);
  });
  it('reports unsound definitions', () => {
    const bad: Simulation = {
      ...cooling,
      inputs: [{ ...cooling.inputs[0]!, step: 0 }],
      equations: [],
      directions: [{ input: 'start', output: 'after10', effect: 'higher' }],
      testCases: [{ inputs: { start: 80, room: 20, k: 0.05 }, expected: { after10: 1, missing: 1 } }],
    };
    expect(verify(bad)).toEqual(expect.arrayContaining(['start: bad range', 'equations, assumptions and limitations are required', expect.stringContaining('case 1')]));
    expect(verify({ ...cooling, testCases: [] })).toEqual(['no test cases']);
    expect(verify({ ...cooling, testCases: [{ inputs: {}, expected: {} }] })[0]).toMatch(/case 1/);
  });
});

describe('graph and charts', () => {
  const edge = (sourceId: string, targetId: string, type = 'prerequisite'): Edge => ({
    id: `${sourceId}-${targetId}`, sourceId, targetId, type, explanation: 'x',
  });
  it('finds neighbours, filtered and limited', () => {
    expect(neighbours(links, 'chain')).toHaveLength(2);
    expect(neighbours(links, 'chain', ['prerequisite'])).toHaveLength(0);
    expect(neighbours(links, 'chain', undefined, 1)).toHaveLength(1);
  });
  it('orders prerequisites earliest first and survives a cycle', () => {
    expect(prerequisitePath([edge('a', 'b'), edge('b', 'c'), edge('z', 'c', 'related')], 'c')).toEqual(['a', 'b']);
    expect(prerequisitePath([edge('a', 'b'), edge('b', 'a')], 'a')).toEqual(['b']);
  });
  it('builds scales and tidy ticks', () => {
    expect(scale([0, 10], [0, 100])(5)).toBe(50);
    expect(scale([1, 1], [0, 100])(1)).toBe(50);
    expect(ticks(0, 60)).toEqual([0, 20, 40, 60]);
    expect(ticks(5, 5)).toEqual([5]);
    expect([format(5.25), format(120.4)]).toEqual(['5.25', '120']);
  });
  it('leaves drafts and retired topics unpublished', () => {
    const list = (['draft', 'in-review', 'reviewed', 'needs-update', 'retired'] as const).map((status) => ({ status }));
    expect(publishedTopics(list).map((t) => t.status)).toEqual(['in-review', 'reviewed', 'needs-update']);
  });
});
