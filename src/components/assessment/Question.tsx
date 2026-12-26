import { useId, useRef, useState, type ReactNode } from 'react';
import type { Question as Model } from '../../core/content/questions';
import { addCard, recordAttempt } from '../../core/store/records';
import type { Confidence } from '../../engines/mastery';
import { move, score, scrambled, shuffle, type Response, type Result } from '../../engines/assessment';

interface Props {
  question: Model;
  image?: { src: string; alt: string } | undefined;
  /** Fixes option order so the server and browser render the same page. */
  seed?: number;
  mode?: 'practice' | 'review' | 'test';
  onSaved?: () => void;
  /** An answer given earlier: shown as answered, and not recorded again. */
  initial?: Response | undefined;
  /** Test conditions: record the answer but show no marks until later. */
  hideMarks?: boolean;
  onAnswer?: (response: Response) => void;
}

export default function Question({ question: q, image, seed = 1, mode = 'practice', onSaved, initial, hideMarks = false, onAnswer }: Props) {
  const name = useId();
  const [truth, setTruth] = useState<Record<string, boolean>>(initial?.kind === 'truth' ? initial.values : {});
  const [picks, setPicks] = useState<string[]>(initial?.kind === 'choice' ? [initial.value] : initial?.kind === 'choices' ? initial.values : []);
  const [values, setValues] = useState<Record<string, string>>(initial?.kind === 'placement' || initial?.kind === 'blanks' ? initial.values : {});
  const [order, setOrder] = useState(() => {
    if (!('items' in q)) return [];
    if (initial?.kind === 'order') return initial.values.map((id) => q.items.find((i) => i.id === id)!);
    return scrambled(q.items, seed);
  });
  const [revealed, setRevealed] = useState(initial !== undefined);
  const [result, setResult] = useState<Result | undefined>(() => (initial ? score(q, initial) : undefined));
  const done = result !== undefined;
  const marks = done && !hideMarks;
  const [confidence, setConfidence] = useState<Confidence>();
  const [saved, setSaved] = useState('');
  const started = useRef(0);

  const submit = (response: Response) => {
    const marked = score(q, response);
    setResult(marked);
    onAnswer?.(response);
    const seconds = started.current ? Math.round((Date.now() - started.current) / 1000) : 0;
    const attempt = { questionId: q.id, questionVersion: q.version, conceptIds: q.conceptIds, difficulty: q.difficulty, score: marked.score, selfRated: marked.selfRated, confidence, seconds, mode };
    recordAttempt(attempt, response.kind === 'card' ? response.value : undefined).then(
      () => { setSaved('Saved on this device.'); onSaved?.(); },
      () => setSaved('Your browser did not let the app save this answer.'),
    );
  };
  const reset = () => {
    setTruth({});
    setPicks([]);
    setValues({});
    setOrder('items' in q ? scrambled(q.items, seed) : []);
    setRevealed(false);
    setResult(undefined);
    setConfidence(undefined);
    setSaved('');
    started.current = 0;
  };
  const tick = (id: string) => (marks && id in result.parts ? (result.parts[id] ? ' ✓ right' : ' ✗ wrong') : '');
  const check = (response: Response, ready: boolean) =>
    !done && (
      <button type="button" className="primary" disabled={!ready} onClick={() => submit(response)}>Check answer</button>
    );

  let body: ReactNode;
  switch (q.format) {
    case 'mcq':
      body = (
        <>
          {q.statements.map((s) => (
            <fieldset key={s.id} disabled={done}>
              <legend>{s.text}{tick(s.id)}</legend>
              {[true, false].map((v) => (
                <label key={String(v)}>
                  <input type="radio" name={`${name}-${s.id}`} checked={truth[s.id] === v} onChange={() => setTruth({ ...truth, [s.id]: v })} />
                  {v ? 'True' : 'False'}
                </label>
              ))}
              {marks && s.explanation && <p className="why">{s.explanation}</p>}
            </fieldset>
          ))}
          {check({ kind: 'truth', values: truth }, Object.keys(truth).length === q.statements.length)}
        </>
      );
      break;
    case 'single-best-answer':
    case 'clinical-vignette':
    case 'graph-interpretation':
    case 'image-identification':
    case 'multiple-response': {
      const many = q.format === 'multiple-response';
      const right = (id: string) => (q.format === 'multiple-response' ? q.answers.includes(id) : q.answer === id);
      body = (
        <>
          <fieldset disabled={done}>
            <legend>{many ? 'Choose all that apply' : 'Choose one'}</legend>
            {shuffle(q.options, seed).map((o) => (
              <div key={o.id}>
                <label>
                  <input
                    type={many ? 'checkbox' : 'radio'}
                    name={name}
                    checked={picks.includes(o.id)}
                    onChange={() =>
                      setPicks(!many ? [o.id] : picks.includes(o.id) ? picks.filter((p) => p !== o.id) : [...picks, o.id])
                    }
                  />
                  <span>{o.text}{marks && (right(o.id) ? ' ✓ correct answer' : picks.includes(o.id) ? ' ✗ wrong' : '')}</span>
                </label>
                {marks && o.explanation && <p className="why">{o.explanation}</p>}
              </div>
            ))}
          </fieldset>
          {check(many ? { kind: 'choices', values: picks } : { kind: 'choice', value: picks[0] ?? '' }, picks.length > 0)}
        </>
      );
      break;
    }
    case 'anatomy-labelling':
    case 'matching':
    case 'drag-and-drop': {
      // Selection lists work with touch, keyboard and screen readers alike.
      const choices = shuffle([...new Set(q.pairs.map((p) => p.answer))], seed);
      body = (
        <>
          {q.pairs.map((p) => (
            <label key={p.id} className="stack">
              <span>{p.prompt}{tick(p.id)}</span>
              <select disabled={done} value={values[p.id] ?? ''} onChange={(e) => setValues({ ...values, [p.id]: e.target.value })}>
                <option value="">Choose…</option>
                {choices.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              {marks && !result.parts[p.id] && <span className="muted">Correct: {p.answer}</span>}
            </label>
          ))}
          {check({ kind: 'placement', values }, q.pairs.every((p) => values[p.id]))}
        </>
      );
      break;
    }
    case 'fill-blank':
      body = (
        <>
          {q.blanks.map((b) => (
            <label key={b.id} className="stack">
              <span>{b.label}{tick(b.id)}</span>
              <input type="text" autoComplete="off" readOnly={done} value={values[b.id] ?? ''} onChange={(e) => setValues({ ...values, [b.id]: e.target.value })} />
              {marks && !result.parts[b.id] && <span className="muted">Accepted: {b.accept.join(', ')}</span>}
            </label>
          ))}
          {check({ kind: 'blanks', values }, q.blanks.every((b) => values[b.id]?.trim()))}
        </>
      );
      break;
    case 'pathway-ordering':
      body = (
        <>
          <ol className="order">
            {order.map((item, i) => (
              <li key={item.id}>
                <span>{item.text}</span>
                <button type="button" disabled={done || i === 0} onClick={() => setOrder(move(order, i, -1))} aria-label={`Move ${item.text} up`}>↑</button>
                <button type="button" disabled={done || i === order.length - 1} onClick={() => setOrder(move(order, i, 1))} aria-label={`Move ${item.text} down`}>↓</button>
              </li>
            ))}
          </ol>
          {marks && <p className="muted">Correct order: {q.items.map((i) => i.text).join(' → ')}</p>}
          {check({ kind: 'order', values: order.map((i) => i.id) }, true)}
        </>
      );
      break;
    case 'short-answer':
    case 'viva':
      body = (
        <>
          <label className="stack">
            <span>Your answer (not saved, not marked)</span>
            <textarea rows={3} value={values['text'] ?? ''} onChange={(e) => setValues({ text: e.target.value })} />
          </label>
          {!revealed && <button type="button" className="primary" onClick={() => setRevealed(true)}>Show model answer</button>}
          {revealed && <p><strong>Model answer:</strong> {q.modelAnswer}</p>}
          {revealed && !done && (
            <div className="row" role="group" aria-label="Rate your answer">
              {([[0, 'Missed it'], [0.5, 'Partly'], [1, 'Got it']] as const).map(([v, label]) => (
                <button key={v} type="button" onClick={() => submit({ kind: 'self', value: v })}>{label}</button>
              ))}
            </div>
          )}
        </>
      );
      break;
    case 'flashcard':
      body = (
        <>
          {!revealed && <button type="button" className="primary" onClick={() => setRevealed(true)}>Turn card over</button>}
          {revealed && <p className="card-back">{q.back}</p>}
          {revealed && !done && (
            <div className="row" role="group" aria-label="How well did you remember?">
              {(['again', 'hard', 'good', 'easy'] as const).map((r) => (
                <button key={r} type="button" onClick={() => submit({ kind: 'card', value: r })}>{r[0]!.toUpperCase() + r.slice(1)}</button>
              ))}
            </div>
          )}
        </>
      );
      break;
  }

  return (
    <article className="question" aria-labelledby={`${name}-stem`} onPointerDown={() => (started.current ||= Date.now())}>
      <h3 id={`${name}-stem`}>{q.stem}</h3>
      {image && <img src={image.src} alt={image.alt} />}
      {!done && !['short-answer', 'viva', 'flashcard'].includes(q.format) && (
        <label className="stack">
          <span>How sure are you? (optional)</span>
          <select value={confidence ?? ''} onChange={(e) => setConfidence((e.target.value || undefined) as Confidence | undefined)}>
            <option value="">Not saying</option>
            <option value="low">Not sure</option>
            <option value="medium">Fairly sure</option>
            <option value="high">Very sure</option>
          </select>
        </label>
      )}
      {body}
      <div aria-live="polite">
        {done && hideMarks && <p className="notice">Answer recorded. Marks come at the end.</p>}
        {marks && (
          <div className={`notice explain ${result.score === 1 ? 'right' : result.score === 0 ? 'wrong' : 'partly'}`}>
            <p className="verdict">{result.score === 1 ? '✓ Correct' : result.score === 0 ? '✗ Not correct' : '◐ Partly correct'}</p>
            <p><strong>{result.selfRated ? 'Your own rating' : 'Score'}: {Math.round(result.score * 100)}%</strong></p>
            <p className="kicker">Key point</p>
            <p>{q.explanation}</p>
            <p className="muted">{saved}</p>
            <div className="row">
              {!initial && mode !== 'test' && <button type="button" onClick={reset}>Try again</button>}
              {q.format !== 'flashcard' && result.score === 1 && (
                <button type="button" onClick={() => addCard(q.id).then(() => { setSaved('Added to revision.'); onSaved?.(); })}>Add to revision</button>
              )}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
