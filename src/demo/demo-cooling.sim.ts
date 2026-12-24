import type { Simulation } from '../engines/simulation';

const temperature = (v: Record<string, number>, minutes: number) =>
  v['room']! + (v['start']! - v['room']!) * Math.exp(-v['k']! * minutes);

const cooling: Simulation = {
  id: 'sim.demo-cooling',
  title: 'Demo: a cooling drink',
  version: 1,
  status: 'draft',
  inputs: [
    { name: 'start', label: 'Starting temperature', symbol: 'T0', unit: '°C', default: 80, min: 40, max: 95, step: 5 },
    { name: 'room', label: 'Room temperature', symbol: 'Ts', unit: '°C', default: 20, min: 0, max: 35, step: 5 },
    { name: 'k', label: 'Cooling constant', symbol: 'k', unit: 'per minute', default: 0.05, min: 0.01, max: 0.2, step: 0.01 },
  ],
  outputs: [{ name: 'after10', label: 'Temperature after 10 minutes', unit: '°C' }],
  objectiveIds: [],
  referenceIds: [],
  mechanism: ['Heat leaves faster while the drink is much warmer than the room, so it cools quickly at first and then slowly.'],
  directions: [
    { input: 'start', output: 'after10', effect: 'higher' },
    { input: 'room', output: 'after10', effect: 'higher' },
    { input: 'k', output: 'after10', effect: 'lower' },
  ],
  equations: ['T(t) = Ts + (T0 − Ts) × e^(−k × t)'],
  assumptions: ['The room temperature stays the same.', 'The drink is the same temperature throughout.'],
  limitations: ['Ignores evaporation and the shape of the cup.'],
  graph: { xLabel: 'Minutes', yLabel: 'Temperature (°C)', from: 0, to: 60, points: 31, yRange: [0, 100] },
  run: (v) => ({ after10: temperature(v, 10) }),
  curve: temperature,
  // Worked by hand: 20 + 60 × e^-0.5 = 56.39
  testCases: [
    { inputs: { start: 80, room: 20, k: 0.05 }, expected: { after10: 56.39 }, tolerance: 0.001 },
    { inputs: { start: 40, room: 35, k: 0.01 }, expected: { after10: 39.52 }, tolerance: 0.001 },
  ],
};

export default cooling;
