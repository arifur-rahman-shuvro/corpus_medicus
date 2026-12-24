import { describe, expect, it } from 'vitest';
import { caseSchema, type Decision } from '../../src/core/content/cases';
import { stiffBicycle } from '../../src/demo/case';
import { scoreDecision } from '../../src/engines/case';

const single = stiffBicycle.steps[1]!.decision!;
const several = stiffBicycle.steps[2]!.decision!;

describe('case scoring', () => {
  it.each<[Decision, string[], number]>([
    [single, ['change'], 1],
    [single, ['colour'], 0],
    [single, ['change', 'colour'], 0],
    [single, [], 0],
    [several, ['pressure', 'soap'], 1],
    [several, ['pressure'], 0.5],
    [several, ['pressure', 'chain'], 0],
    [several, ['chain'], 0],
    [several, ['soap', 'soap'], 0.5],
  ])('scores %#', (decision, picks, expected) => expect(scoreDecision(decision, picks)).toBe(expected));
});

describe('case records', () => {
  const problems = (change: (c: any) => void) => {
    const record = structuredClone(stiffBicycle) as any;
    change(record);
    return caseSchema.safeParse(record).error?.issues.map((i) => i.message).join() ?? '';
  };
  it('accepts the demo case', () => expect(problems(() => {})).toBe(''));
  it.each<[string, (c: any) => void, string]>([
    ['a real patient', (c) => (c.fictional = false), 'expected true'],
    ['no correct choice', (c) => c.steps[1].decision.options.forEach((o: any) => (o.correct = false)), 'needs a correct choice'],
    ['two answers to a single choice', (c) => (c.steps[1].decision.options[1].correct = true), 'multiple: true'],
    ['a choice without feedback', (c) => delete c.steps[1].decision.options[0].feedback, 'expected string'],
    ['management without a place', (c) => delete c.steps[4].jurisdiction, 'jurisdiction and guidanceDate'],
    ['an empty step', (c) => (c.steps[0].information = []), 'information or a decision'],
    ['repeated step IDs', (c) => (c.steps[1].id = 'presentation'), 'step IDs must be unique'],
  ])('refuses %s', (_, change, message) => expect(problems(change)).toContain(message));
});
