/**
 * The Hodgkin–Huxley equations (J Physiol 1952) for one patch of squid giant axon at 6.3 °C,
 * in the usual modern sign convention with rest at −65 mV. Forward Euler, 0.01 ms steps.
 */
export interface Settings {
  /** Current of a 1 ms pulse starting at 1 ms, µA/cm². */
  stimulus: number;
  /** Fraction of sodium and potassium channels left working, 0 to 1. */
  sodium?: number;
  potassium?: number;
}

export const step = 0.01;
export const duration = 15;

/** x / (1 − e^(−x/10)), with its limit at zero. */
const ratio = (x: number) => (Math.abs(x) < 1e-7 ? 10 : x / (1 - Math.exp(-x / 10)));

const rates = (v: number) => ({
  m: [0.1 * ratio(v + 40), 4 * Math.exp(-(v + 65) / 18)],
  h: [0.07 * Math.exp(-(v + 65) / 20), 1 / (1 + Math.exp(-(v + 35) / 10))],
  n: [0.01 * ratio(v + 55), 0.125 * Math.exp(-(v + 65) / 80)],
}) as const;

/** Membrane voltage (mV) at every step. */
export function trace({ stimulus, sodium = 1, potassium = 1 }: Settings): number[] {
  let v = -65;
  const start = rates(v);
  let m = start.m[0] / (start.m[0] + start.m[1]);
  let h = start.h[0] / (start.h[0] + start.h[1]);
  let n = start.n[0] / (start.n[0] + start.n[1]);
  // The leak reversal is chosen so that the resting patch carries no net current.
  const leak = v + (120 * m ** 3 * h * (v - 50) + 36 * n ** 4 * (v + 77)) / 0.3;
  const out = [v];
  const steps = Math.round(duration / step);
  for (let i = 0; i < steps; i++) {
    const t = i * step;
    const input = t >= 1 && t < 2 ? stimulus : 0;
    const ionic = sodium * 120 * m ** 3 * h * (v - 50) + potassium * 36 * n ** 4 * (v + 77) + 0.3 * (v - leak);
    const r = rates(v);
    m += step * (r.m[0] * (1 - m) - r.m[1] * m);
    h += step * (r.h[0] * (1 - h) - r.h[1] * h);
    n += step * (r.n[0] * (1 - n) - r.n[1] * n);
    v += step * (input - ionic);
    out.push(v);
  }
  return out;
}

/** Evenly spaced points for a chart. */
export const points = (values: number[], every = 10) =>
  values.flatMap((y, i) => (i % every === 0 ? [{ x: Number((i * step).toFixed(2)), y: Number(y.toFixed(1)) }] : []));
