import { describe, expect, it } from 'vitest';
import { poolOf } from '../../src/core/arena-pool';
import { questions } from '../../src/demo/data';
import type { Attempt } from '../../src/engines/mastery';
import { anything, build, clock, filterPool, previouslyWrong, restore, results, start } from '../../src/engines/test';

const pool = questions.map((question) => ({ question, subjects: ['Demo'], topics: ['T'] }));
const byId = new Map(questions.map((q) => [q.id, q]));
const none = new Set<string>();
const attempt = (questionId: string, score: number, time: number) => ({ questionId, score, time }) as Attempt;

describe('custom tests', () => {
  it('filters by every criterion', () => {
    expect(filterPool(pool, anything, none, none)).toHaveLength(pool.length);
    expect(filterPool(pool, { ...anything, format: 'viva' }, none, none)).toHaveLength(1);
    expect(filterPool(pool, { ...anything, subject: 'Other' }, none, none)).toHaveLength(0);
    expect(filterPool(pool, { ...anything, topic: 'Other' }, none, none)).toHaveLength(0);
    expect(filterPool(pool, { ...anything, difficulty: 'advanced' }, none, none)).toHaveLength(0);
    expect(filterPool(pool, { ...anything, which: 'wrong' }, new Set(['q.demo-sba']), none)).toHaveLength(1);
    expect(filterPool(pool, { ...anything, which: 'weak' }, none, new Set(['concept.demo']))).toHaveLength(pool.length);
    expect(filterPool(pool, { ...anything, which: 'weak' }, none, none)).toHaveLength(0);
  });
  it('counts only the latest answer as wrong or right', () => {
    expect([...previouslyWrong([attempt('a', 1, 2), attempt('a', 0, 1), attempt('b', 0.5, 3)])]).toEqual(['b']);
  });
  it('repeats a selection for the same seed and not another', () => {
    expect(build(pool, 5, 42)).toEqual(build([...pool].reverse(), 5, 42));
    expect(build(pool, 5, 42)).not.toEqual(build(pool, 5, 43));
    expect(build(pool, 99, 1)).toHaveLength(pool.length);
  });
  it('forces end-of-test marks when timed, and scores unanswered as zero', () => {
    const sitting = start(1, ['q.demo-sba', 'q.demo-short', 'q.demo-mcq', 'q.demo-multi'], byId, 60_000, false);
    expect(sitting.atEnd).toBe(true);
    sitting.answers = { 'q.demo-sba': { kind: 'choice', value: 'four' }, 'q.demo-short': { kind: 'self', value: 0.5 } };
    expect(results(sitting, byId)).toEqual({ percent: 38, answered: 2, selfRated: 1, total: 4 });
  });
  it('restores a saved test and drops changed questions', () => {
    const sitting = { ...start(1, ['q.demo-sba', 'q.demo-mcq'], byId, 0, false), at: 1, answers: { 'q.demo-mcq': { kind: 'self' as const, value: 1 as const } } };
    expect(restore(JSON.stringify(sitting), byId)).toEqual(sitting);
    const changed = restore(JSON.stringify({ ...sitting, versions: { 'q.demo-sba': 1, 'q.demo-mcq': 9 } }), byId);
    expect(changed).toMatchObject({ ids: ['q.demo-sba'], answers: {}, at: 0 });
    expect(restore('not json', byId)).toBeUndefined();
    expect(restore(JSON.stringify(sitting), new Map())).toBeUndefined();
  });
  it('shows minutes and seconds', () => expect([clock(61_000), clock(500), clock(-5)]).toEqual(['1:01', '0:01', '0:00']));
  it('finds subjects and topics through objectives', () => {
    const topics = [{ id: 't', title: 'T', subjectIds: ['s', 'x'], objectives: [{ id: questions[0]!.objectiveIds[0]! }] }];
    expect(poolOf([questions[0]!], topics, { s: 'S' })[0]).toMatchObject({ topics: ['T'], subjects: ['S', 'x'] });
  });
});
