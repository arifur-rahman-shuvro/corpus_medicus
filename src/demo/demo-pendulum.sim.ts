import type { Simulation } from '../engines/simulation';

const period = (length: number, gravity: number) => 2 * Math.PI * Math.sqrt(length / gravity);

const pendulum: Simulation = {
  id: 'sim.demo-pendulum',
  title: 'Demo: a swinging pendulum',
  version: 1,
  status: 'draft',
  inputs: [
    { name: 'length', label: 'String length', symbol: 'L', unit: 'm', default: 1, min: 0.2, max: 3, step: 0.1 },
    { name: 'gravity', label: 'Gravity', symbol: 'g', unit: 'm/s²', default: 9.8, min: 1.6, max: 24.8, step: 0.1,
      usual: { low: 9.7, high: 9.9, source: 'at the surface of the Earth' } },
    { name: 'mass', label: 'Weight of the bob', symbol: 'm', unit: 'kg', default: 1, min: 0.1, max: 5, step: 0.1 },
  ],
  outputs: [
    { name: 'period', label: 'Time for one swing and back', unit: 's' },
    { name: 'rate', label: 'Swings per minute', unit: '' },
  ],
  objectiveIds: [],
  referenceIds: [],
  mechanism: [
    'A longer string has further to travel, so each swing takes longer.',
    'Stronger gravity pulls the bob back faster.',
    'A heavier bob is pulled harder but is also harder to move, so weight makes no difference.',
  ],
  equations: ['T = 2π × √(L / g)', 'swings per minute = 60 / T'],
  assumptions: ['The swings are small.', 'The string has no weight and does not stretch.'],
  limitations: ['Ignores air resistance and friction.', 'Wide swings take a little longer than this.'],
  graph: { xLabel: 'String length (m)', yLabel: 'Time for one swing (s)', from: 0.2, to: 3, points: 29 },
  run: (v) => ({ period: period(v['length']!, v['gravity']!), rate: 60 / period(v['length']!, v['gravity']!) }),
  curve: (v, length) => period(length, v['gravity']!),
  directions: [
    { input: 'length', output: 'period', effect: 'higher' },
    { input: 'gravity', output: 'period', effect: 'lower' },
    { input: 'mass', output: 'period', effect: 'same' },
  ],
  // Worked by hand: 2π × √(1 / 9.8) = 2.007; 2π × √(2 / 9.8) = 2.838
  testCases: [
    { inputs: { length: 1, gravity: 9.8, mass: 1 }, expected: { period: 2.007, rate: 29.89 }, tolerance: 0.001 },
    { inputs: { length: 2, gravity: 9.8, mass: 3 }, expected: { period: 2.838 }, tolerance: 0.001 },
  ],
};

export default pendulum;
