import { useEffect, useId, useRef, useState } from 'react';
import type { CaseRecord, CaseStep } from '../../core/content/cases';
import { setSetting, setting } from '../../core/store/records';
import { scoreDecision } from '../../engines/case';

type Data = Pick<CaseRecord, 'steps' | 'uncertainty'>;
const title = (kind: string) => kind[0]!.toUpperCase() + kind.slice(1);
const percent = (score: number) => `${Math.round(score * 100)}%`;

interface StepProps {
  step: CaseStep;
  number: number;
  total: number;
  score: number | undefined;
  /** The learner has moved on, so an unanswered decision is closed: later facts would give it away. */
  passed: boolean;
  onScore: (score: number, picks: string[]) => void;
  /** Choices restored from an earlier visit. */
  saved: string[] | undefined;
}

function Step({ step, number, total, score, passed, onScore, saved }: StepProps) {
  const name = useId();
  const [picks, setPicks] = useState<string[]>(saved ?? []);
  const heading = useRef<HTMLHeadingElement>(null);
  // A newly revealed step is announced and scrolled to.
  useEffect(() => {
    if (number > 1 && !saved) heading.current?.focus();
  }, []);
  const d = step.decision;
  const done = score !== undefined || passed;

  return (
    <section className="question">
      <h2 ref={heading} tabIndex={-1}>Step {number} of {total}: {title(step.kind)}</h2>
      {step.jurisdiction && <p className="muted">Applies to: {step.jurisdiction}, {step.guidanceDate}.</p>}
      {step.information.map((line) => <p key={line}>{line}</p>)}
      {d && (
        <>
          <fieldset disabled={done}>
            <legend>{d.question}{d.multiple ? ' (choose all that apply)' : ''}</legend>
            {d.options.map((o) => (
              <div key={o.id}>
                <label>
                  <input
                    type={d.multiple ? 'checkbox' : 'radio'}
                    name={name}
                    checked={picks.includes(o.id)}
                    onChange={() => setPicks(!d.multiple ? [o.id] : picks.includes(o.id) ? picks.filter((p) => p !== o.id) : [...picks, o.id])}
                  />
                  <span>{o.text}{done && (o.correct ? ' ✓ correct answer' : picks.includes(o.id) ? ' ✗ not the best choice' : '')}</span>
                </label>
                {done && <p className="muted">{o.feedback}</p>}
              </div>
            ))}
          </fieldset>
          {!done && (
            <button type="button" className="primary" disabled={!picks.length} onClick={() => onScore(scoreDecision(d, picks), picks)}>Check answer</button>
          )}
          <p aria-live="polite">{done && <strong>{score === undefined ? 'Skipped. The answers are shown above.' : `Score: ${percent(score)}`}</strong>}</p>
        </>
      )}
    </section>
  );
}

interface Run {
  /** The case's step ids, so an edited case starts afresh. */
  steps: string;
  shown: number;
  scores: Record<string, number>;
  picks: Record<string, string[]>;
  finished: boolean;
}

export default function CasePlayer({ data }: { data: Data }) {
  const steps = data.steps.map((s) => s.id).join();
  const fresh: Run = { steps, shown: 1, scores: {}, picks: {}, finished: false };
  const [state, setState] = useState(fresh);
  // Remounts the steps, to clear or restore their choices.
  const [run, setRun] = useState(0);
  const summary = useRef<HTMLHeadingElement>(null);
  const touched = useRef(false);
  const key = () => `case:${location.pathname}`;
  const change = (next: Run) => {
    touched.current = true;
    setState(next);
    // Kept with the other study data, so backup and "delete all" cover it. Blocked storage only loses the resume.
    void setSetting(key(), JSON.stringify(next)).catch(() => {});
  };
  useEffect(() => {
    setting(key()).then((text) => {
      if (!text || touched.current) return;
      const found = JSON.parse(text) as Run;
      if (found.steps !== steps || !(found.shown >= 1 && found.shown <= data.steps.length)) return;
      setState(found);
      setRun((n) => n + 1);
    }).catch(() => {});
  }, []);
  const { shown, scores, finished, picks } = state;
  useEffect(() => {
    // Move to the summary when the learner finishes now, not when an old run is restored.
    if (finished && touched.current) summary.current?.focus();
  }, [finished]);
  const total = data.steps.length;
  const current = data.steps[shown - 1]!;
  const skipping = current.decision && scores[current.id] === undefined;

  return (
    <>
      {data.steps.slice(0, shown).map((step, i) => (
        <Step key={`${run}-${step.id}`} step={step} number={i + 1} total={total} score={scores[step.id]} passed={finished || i < shown - 1} saved={picks[step.id]} onScore={(s, chosen) => change({ ...state, scores: { ...scores, [step.id]: s }, picks: { ...picks, [step.id]: chosen } })} />
      ))}
      {!finished && (
        <button type="button" onClick={() => change(shown < total ? { ...state, shown: shown + 1 } : { ...state, finished: true })}>
          {skipping ? 'Skip and ' : ''}{shown < total ? (skipping ? 'show next step' : 'Show next step') : skipping ? 'finish' : 'Finish case'}
        </button>
      )}
      {finished && (
        <section className="notice">
          <h2 ref={summary} tabIndex={-1}>Your decisions</h2>
          <ul>
            {data.steps.filter((s) => s.decision).map((s) => (
              <li key={s.id}>
                {title(s.kind)}: {scores[s.id] === undefined ? 'skipped' : percent(scores[s.id]!)}
                <span className="muted"> · Best: {s.decision!.options.filter((o) => o.correct).map((o) => o.text).join('; ')}</span>
              </li>
            ))}
          </ul>
          <h3>What is uncertain</h3>
          <p>{data.uncertainty}</p>
          <button type="button" onClick={() => { change(fresh); setRun(run + 1); window.scrollTo(0, 0); }}>Start again</button>
        </section>
      )}
    </>
  );
}
