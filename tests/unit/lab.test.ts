import { describe, expect, it } from 'vitest';
import { loadContent } from '../../src/core/content/load';
import { stepBy, verify, type Simulation } from '../../src/engines/simulation';
import { publishProblems } from '../../src/simulations/checks';
import { own, simulations } from '../../src/simulations/registry';

const all = await Promise.all(Object.entries(simulations).map(async ([name, load]) => ({ name, sim: await load() })));
const pendulum = all.find((s) => s.name === 'demo-pendulum')!.sim;
const { records } = loadContent('tests/fixtures/valid/content');

describe('experiments', () => {
  it.each(all)('$name is sound and named after its ID', ({ name, sim }) => {
    expect(sim.id).toBe(`sim.${name}`);
    expect(verify(sim)).toEqual([]);
  });
  it('lists no demo as a real experiment', () => expect(own.filter((n) => n.startsWith('demo-'))).toEqual([]));

  it('reports a wrong direction and a limit with no result', () => {
    const wrong: Simulation = { ...pendulum, directions: [{ input: 'length', output: 'period', effect: 'lower' }, { input: 'none', output: 'period', effect: 'same' }] };
    expect(verify(wrong)).toEqual([expect.stringContaining('went higher'), expect.stringContaining('cannot be checked')]);
    const broken: Simulation = { ...pendulum, run: (v) => (v['length'] === 3 ? { period: NaN, rate: NaN } : pendulum.run(v)) };
    expect(verify(broken).join()).toContain('length at 3');
  });

  it('needs real objectives and references before publishing', () => {
    const name = 'demo-pendulum';
    expect(publishProblems(pendulum, name, records)).toEqual(['a published experiment needs an objective', 'a published experiment needs a reference']);
    const good: Simulation = { ...pendulum, status: 'published', objectiveIds: [records.topics[0]!.objectives[0]!.id], referenceIds: [records.references[0]!.id] };
    expect(publishProblems(good, name, records)).toEqual([]);
    const bad: Simulation = { ...good, status: 'published', objectiveIds: ['objective.none'], referenceIds: ['ref.none'] };
    expect(publishProblems(bad, 'other', records)).toHaveLength(3);
  });

  it('steps without rounding noise and stays in range', () => {
    const length = pendulum.inputs[0]!;
    expect(stepBy(length, 0.2, 1)).toBe(0.3);
    expect(stepBy(length, 0.2, -1)).toBe(0.2);
    expect(stepBy(length, 2.95, 5)).toBe(3);
  });
});
