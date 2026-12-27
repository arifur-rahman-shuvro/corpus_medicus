import type { Simulation } from '../engines/simulation';
import { step, trace } from '../lessons/hodgkin-huxley';

let last: { key: string; values: number[] } | undefined;
const solve = (v: Record<string, number>) => {
  const key = `${v['stimulus']}|${v['naBlock']}|${v['kBlock']}`;
  if (last?.key !== key) {
    last = { key, values: trace({ stimulus: v['stimulus']!, sodium: 1 - v['naBlock']! / 100, potassium: 1 - v['kBlock']! / 100 }) };
  }
  return last.values;
};

const actionPotential: Simulation = {
  id: 'sim.action-potential',
  title: 'Make a nerve fire: stimulus strength and channel block',
  version: 1,
  status: 'published',
  inputs: [
    { name: 'stimulus', label: 'Stimulus strength', symbol: 'I', unit: 'µA/cm²', default: 15, min: 0, max: 30, step: 1 },
    { name: 'naBlock', label: 'Sodium channels blocked', symbol: 'Na block', unit: '%', default: 0, min: 0, max: 100, step: 5 },
    { name: 'kBlock', label: 'Potassium channels blocked', symbol: 'K block', unit: '%', default: 0, min: 0, max: 100, step: 5 },
  ],
  outputs: [
    { name: 'peak', label: 'Highest voltage reached', unit: 'mV' },
    { name: 'above', label: 'Time spent above 0 mV', unit: 'ms' },
  ],
  objectiveIds: ['objective.action-potential-04', 'objective.action-potential-06'],
  referenceIds: ['ref.hodgkin-huxley-1952', 'ref.newman-2013', 'ref.taylor-2020', 'ref.ramon-1979'],
  mechanism: [
    'A weak stimulus only nudges the voltage, which drifts back.',
    'Past threshold, opening sodium channels depolarise the membrane, which opens still more of them.',
    'Below threshold the response grows with the stimulus. Above it the spike is nearly full size at once: a stronger pulse changes the peak only slightly and mainly makes the spike come sooner.',
    'Blocking sodium channels lowers the peak and raises the stimulus needed; with enough block there is no spike.',
    'Blocking potassium channels slows the fall, so the spike lasts longer.',
  ],
  equations: ['C × dV/dt = I − gNa·m³h·(V − ENa) − gK·n⁴·(V − EK) − gL·(V − EL)'],
  assumptions: [
    'One small patch of squid giant axon at 6.3 °C, with the constants Hodgkin and Huxley measured.',
    'One stimulus pulse lasting 1 ms.',
    'A blocker removes the same share of channels all the time.',
  ],
  limitations: [
    'Human nerves are warmer and differ in their channels, so their spikes are shorter and the numbers differ.',
    'No myelin and no travel along the axon.',
    'The graph stops at 15 ms, so with most potassium channels blocked the spike may not finish inside it.',
    'Real local anaesthetics block more strongly the more often a nerve fires; this model does not.',
  ],
  graph: { xLabel: 'Time (ms)', yLabel: 'Membrane voltage (mV)', from: 0, to: 15, points: 151, yRange: [-80, 60] },
  run: (v) => {
    const values = solve(v);
    return { peak: Math.max(...values), above: values.filter((y) => y > 0).length * step };
  },
  curve: (v, x) => solve(v)[Math.round(x / step)]!,
  directions: [
    { input: 'stimulus', output: 'peak', effect: 'higher' },
    { input: 'naBlock', output: 'peak', effect: 'lower' },
    { input: 'kBlock', output: 'above', effect: 'higher' },
  ],
  // With no stimulus the patch must stay at its resting voltage and never cross zero.
  testCases: [{ inputs: { stimulus: 0, naBlock: 0, kBlock: 0 }, expected: { peak: -65, above: 0 }, tolerance: 0.01 }],
};

export default actionPotential;
