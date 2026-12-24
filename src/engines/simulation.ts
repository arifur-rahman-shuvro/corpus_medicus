/** Contract from docs/architecture/SIMULATION_ENGINE.md. `run` must be pure. */
export interface Input {
  name: string;
  label: string;
  symbol: string;
  unit: string;
  default: number;
  min: number;
  max: number;
  step: number;
  /** Usual range, with where it comes from. */
  usual?: { low: number; high: number; source: string };
}

export interface Output {
  name: string;
  label: string;
  unit: string;
}

export interface Point {
  x: number;
  y: number;
}

export interface Simulation {
  id: string;
  title: string;
  version: number;
  status: 'draft' | 'in-review' | 'reviewed' | 'needs-update';
  inputs: Input[];
  outputs: Output[];
  objectiveIds: string[];
  referenceIds: string[];
  /** Why the result changes, in words. */
  mechanism: string[];
  equations: string[];
  assumptions: string[];
  limitations: string[];
  graph: { xLabel: string; yLabel: string; from: number; to: number; points: number; yRange?: [number, number] };
  run(values: Record<string, number>): Record<string, number>;
  curve(values: Record<string, number>, x: number): number;
  /** Raising `input` across its range, others at default, moves `output` this way. */
  directions: { input: string; output: string; effect: Direction }[];
  testCases: { inputs: Record<string, number>; expected: Record<string, number>; tolerance?: number }[];
}

export type Evaluation =
  | { ok: true; values: Record<string, number>; series: Point[]; unusual: string[] }
  | { ok: false; error: string };

export const defaults = (sim: Simulation): Record<string, number> =>
  Object.fromEntries(sim.inputs.map((i) => [i.name, i.default]));

export function evaluate(sim: Simulation, inputs: Record<string, number>): Evaluation {
  const unusual: string[] = [];
  for (const input of sim.inputs) {
    const value = inputs[input.name];
    if (value === undefined || !Number.isFinite(value)) return { ok: false, error: `${input.label} needs a number.` };
    if (value < input.min || value > input.max) {
      return { ok: false, error: `${input.label} must be between ${input.min} and ${input.max} ${input.unit}.` };
    }
    if (input.usual && (value < input.usual.low || value > input.usual.high)) unusual.push(input.label);
  }
  const values = sim.run(inputs);
  const { from, to, points } = sim.graph;
  const series = Array.from({ length: points }, (_, i) => {
    const x = from + ((to - from) * i) / (points - 1);
    return { x, y: sim.curve(inputs, x) };
  });
  if (![...Object.values(values), ...series.map((p) => p.y)].every(Number.isFinite)) {
    return { ok: false, error: 'These values give no meaningful result.' };
  }
  return { ok: true, values, series, unusual };
}

/** Problems in a definition or its test cases; empty when sound. */
export function verify(sim: Simulation): string[] {
  const problems: string[] = [];
  for (const i of sim.inputs) {
    if (!(i.min < i.max && i.step > 0 && i.default >= i.min && i.default <= i.max)) problems.push(`${i.name}: bad range`);
  }
  if (!sim.equations.length || !sim.assumptions.length || !sim.limitations.length) {
    problems.push('equations, assumptions and limitations are required');
  }
  if (!sim.mechanism.length) problems.push('a mechanism is required');
  if (!sim.testCases.length) problems.push('no test cases');
  if (!sim.directions.length) problems.push('no direction checks');
  // Every limit must give a result.
  for (const i of sim.inputs) {
    for (const value of [i.min, i.default, i.max]) {
      const result = evaluate(sim, { ...defaults(sim), [i.name]: value });
      if (!result.ok) problems.push(`${i.name} at ${value}: ${result.error}`);
    }
  }
  for (const d of sim.directions) {
    const input = sim.inputs.find((i) => i.name === d.input);
    const at = (value: number) => {
      const result = evaluate(sim, { ...defaults(sim), [d.input]: value });
      return result.ok ? result.values[d.output] : undefined;
    };
    const low = input && at(input.min);
    const high = input && at(input.max);
    if (low === undefined || high === undefined) problems.push(`direction ${d.input} → ${d.output}: cannot be checked`);
    else if (direction(low, high) !== d.effect) problems.push(`direction ${d.input} → ${d.output}: went ${direction(low, high)}, expected ${d.effect}`);
  }
  sim.testCases.forEach((test, n) => {
    const result = evaluate(sim, test.inputs);
    if (!result.ok) return problems.push(`case ${n + 1}: ${result.error}`);
    for (const [name, expected] of Object.entries(test.expected)) {
      const actual = result.values[name];
      const allowed = (test.tolerance ?? 0.01) * Math.max(Math.abs(expected), 1e-9);
      if (actual === undefined || Math.abs(actual - expected) > allowed) {
        problems.push(`case ${n + 1}: ${name} is ${actual}, expected ${expected}`);
      }
    }
    return;
  });
  return problems;
}

export type Direction = 'higher' | 'lower' | 'same';

export const direction = (before: number, after: number): Direction =>
  Math.abs(after - before) < 1e-9 ? 'same' : after > before ? 'higher' : 'lower';

/** One or more steps up or down, kept in range and free of rounding noise. */
export function stepBy(input: Input, value: number, steps: number): number {
  const decimals = String(input.step).split('.')[1]?.length ?? 0;
  return Number(Math.min(Math.max(value + steps * input.step, input.min), input.max).toFixed(decimals));
}
