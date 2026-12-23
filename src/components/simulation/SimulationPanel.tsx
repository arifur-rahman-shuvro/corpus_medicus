import { useState } from 'react';
import { format } from '../../engines/chart';
import { defaults, direction, evaluate, type Direction, type Simulation } from '../../engines/simulation';
import LineChart from '../visual/LineChart';

/** Takes the whole definition; functions cannot cross from server to browser, so wrap it per simulation. */
export default function SimulationPanel({ sim }: { sim: Simulation }) {
  const [values, setValues] = useState(() => defaults(sim));
  const [guess, setGuess] = useState<Direction>();
  const [outcome, setOutcome] = useState<string>();
  const result = evaluate(sim, values);
  const watched = sim.outputs[0]!;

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
      <h2>{sim.title}</h2>
      <p className="muted">Simplified educational model. Not for clinical calculation. Status: {sim.status}.</p>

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
        <label key={i.name} className="stack">
          <span>{i.label} ({i.symbol}): <strong>{values[i.name]} {i.unit}</strong></span>
          <input type="range" min={i.min} max={i.max} step={i.step} value={values[i.name]} onChange={(e) => set(i.name, Number(e.target.value))} />
        </label>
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
        <LineChart title={sim.title} xLabel={sim.graph.xLabel} yLabel={sim.graph.yLabel} series={result.series} />
      )}

      <h3>How it works</h3>
      <ul>{sim.equations.map((e) => <li key={e}><code>{e}</code></li>)}</ul>
      <h3>Assumptions</h3>
      <ul>{sim.assumptions.map((a) => <li key={a}>{a}</li>)}</ul>
      <h3>Limitations</h3>
      <ul>{sim.limitations.map((l) => <li key={l}>{l}</li>)}</ul>
    </section>
  );
}
