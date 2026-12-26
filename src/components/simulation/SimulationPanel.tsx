import { useState } from 'react';
import { format } from '../../engines/chart';
import { defaults, direction, evaluate, stepBy, type Direction, type Simulation } from '../../engines/simulation';
import LineChart from '../visual/LineChart';

/** Takes the whole definition; functions cannot cross from server to browser, so <Lab> loads it by name. */
export default function SimulationPanel({ sim }: { sim: Simulation }) {
  const [values, setValues] = useState(() => defaults(sim));
  const [guess, setGuess] = useState<Direction>();
  const [outcome, setOutcome] = useState<string>();
  const [watch, setWatch] = useState(sim.outputs[0]!.name);
  const result = evaluate(sim, values);
  const watched = sim.outputs.find((o) => o.name === watch) ?? sim.outputs[0]!;

  const set = (name: string, value: number) => {
    const next = { ...values, [name]: value };
    const after = evaluate(sim, next);
    if (guess && result.ok && after.ok) {
      const actual = direction(result.values[watched.name]!, after.values[watched.name]!);
      setOutcome(`You predicted “${guess}”. ${watched.label} went: ${actual}.`);
      setGuess(undefined);
    }
    setValues(next);
  };

  return (
    <section className="simulation" aria-label={sim.title}>
      <h2>Experiment</h2>
      <p className="muted">Simplified educational model. Not for clinical calculation.{sim.status === 'needs-update' && ' Needs update.'}</p>

      {sim.outputs.length > 1 && (
        <label className="stack">
          <span>Result to predict</span>
          <select value={watch} onChange={(e) => { setWatch(e.target.value); setOutcome(undefined); }}>
            {sim.outputs.map((o) => <option key={o.name} value={o.name}>{o.label}</option>)}
          </select>
        </label>
      )}
      <fieldset>
        <legend>Predict first (optional): after your next change, {watched.label.toLowerCase()} will be…</legend>
        {(['higher', 'same', 'lower'] as const).map((d) => (
          <label key={d}>
            <input type="radio" name={`${sim.id}-guess`} checked={guess === d} onChange={() => { setGuess(d); setOutcome(undefined); }} />
            {d}
          </label>
        ))}
      </fieldset>

      {sim.inputs.map((i) => (
        <div key={i.name} className="stack">
          <label htmlFor={`${sim.id}-${i.name}`}>{i.label} ({i.symbol}): <strong>{values[i.name]} {i.unit}</strong></label>
          <div className="stepper">
            <button type="button" aria-label={`Lower ${i.label.toLowerCase()}`} disabled={values[i.name]! <= i.min} onClick={() => set(i.name, stepBy(i, values[i.name]!, -1))}>−</button>
            <input id={`${sim.id}-${i.name}`} type="range" min={i.min} max={i.max} step={i.step} value={values[i.name]} onChange={(e) => set(i.name, Number(e.target.value))} />
            <button type="button" aria-label={`Raise ${i.label.toLowerCase()}`} disabled={values[i.name]! >= i.max} onClick={() => set(i.name, stepBy(i, values[i.name]!, 1))}>+</button>
          </div>
          {i.usual && <span className="muted">Usual: {i.usual.low} to {i.usual.high} {i.unit} ({i.usual.source})</span>}
        </div>
      ))}
      <button type="button" onClick={() => { setValues(defaults(sim)); setOutcome(undefined); }}>Reset</button>

      <div aria-live="polite">
        {outcome && <p><strong>{outcome}</strong></p>}
        {result.ok ? (
          <dl>
            {sim.outputs.map((o) => (
              <div key={o.name}><dt>{o.label}</dt><dd>{format(result.values[o.name]!)} {o.unit}</dd></div>
            ))}
          </dl>
        ) : (
          <p role="alert">{result.error}</p>
        )}
        {result.ok && result.unusual.length > 0 && <p>Outside the usual range: {result.unusual.join(', ')}.</p>}
      </div>

      {result.ok && (
        <LineChart title={sim.title} xLabel={sim.graph.xLabel} yLabel={sim.graph.yLabel} series={result.series} {...(sim.graph.yRange && { yRange: sim.graph.yRange })} />
      )}

      <h3>Why it happens</h3>
      <ul>{sim.mechanism.map((m) => <li key={m}>{m}</li>)}</ul>
      <h3>Equations</h3>
      <ul>{sim.equations.map((e) => <li key={e}><code>{e}</code></li>)}</ul>
      <h3>Assumptions</h3>
      <ul>{sim.assumptions.map((a) => <li key={a}>{a}</li>)}</ul>
      <h3>Limitations</h3>
      <ul>{sim.limitations.map((l) => <li key={l}>{l}</li>)}</ul>
    </section>
  );
}
