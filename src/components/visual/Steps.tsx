import { useState } from 'react';

export default function Steps({ title, steps }: { title: string; steps: { title: string; text: string }[] }) {
  const [at, setAt] = useState(0);
  const step = steps[at]!;
  return (
    <section className="steps" aria-label={title}>
      <h3>{title}</h3>
      <div aria-live="polite">
        <p className="muted">Step {at + 1} of {steps.length}</p>
        <p><strong>{step.title}.</strong> {step.text}</p>
      </div>
      <div className="row">
        <button type="button" onClick={() => setAt(at - 1)} disabled={at === 0}>Previous</button>
        <button type="button" onClick={() => setAt(at + 1)} disabled={at === steps.length - 1}>Next</button>
      </div>
      <details>
        <summary>All steps</summary>
        <ol>{steps.map((s) => <li key={s.title}>{s.title}: {s.text}</li>)}</ol>
      </details>
    </section>
  );
}
