import { useEffect, useMemo, useRef, useState } from 'react';
import { all, masteryByConcept, setSetting, setting } from '../../core/store/records';
import type { Attempt } from '../../engines/mastery';
import { anything, build, clock, filterPool, previouslyWrong, restore, results, start, type Criteria, type PoolItem, type Sitting } from '../../engines/test';
import Question from '../assessment/Question';

export interface ArenaProps {
  pool: PoolItem[];
  /** Pictures by question ID. */
  images?: Record<string, { src: string; alt: string }>;
  /** Separates a demo test from a real one. */
  name: string;
}

const unique = (values: string[]) => [...new Set(values)].sort();
const readable = (value: string) => value.replaceAll('-', ' ');
const newSeed = () => (Math.floor(Math.random() * 900000) + 100000);

export default function Arena({ pool, images = {}, name }: ArenaProps) {
  const questions = useMemo(() => new Map(pool.map((p) => [p.question.id, p.question])), [pool]);
  const key = `arena-test:${name}`;
  const [criteria, setCriteria] = useState<Criteria>(anything);
  const [count, setCount] = useState(10);
  const [minutes, setMinutes] = useState(0);
  const [atEnd, setAtEnd] = useState(false);
  const [history, setHistory] = useState<{ wrong: Set<string>; weak: Set<string> }>({ wrong: new Set(), weak: new Set() });
  const [saved, setSaved] = useState<Sitting>();
  const [sitting, setSitting] = useState<Sitting>();
  const [finished, setFinished] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [problem, setProblem] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);

  const readHistory = () =>
    Promise.all([all('attempts'), masteryByConcept()]).then(([attempts, mastery]) =>
      setHistory({
        wrong: previouslyWrong(attempts as unknown as Attempt[]),
        weak: new Set(Object.entries(mastery).filter(([, m]) => m.state === 'weak' || m.state === 'needs revision').map(([id]) => id)),
      }),
    );
  useEffect(() => {
    Promise.all([readHistory(), setting(key).then((text) => setSaved(text ? restore(text, questions) : undefined))]).catch(() =>
      setProblem('Your browser will not let the app save. You can still take a test, but it cannot be resumed.'),
    );
  }, []);

  const keep = (value: Sitting | undefined) => setSetting(key, value ? JSON.stringify(value) : '').catch(() => {});
  const running = sitting !== undefined && !finished;

  // Every change to a running test is kept, so it can be resumed.
  useEffect(() => {
    if (running) void keep(sitting);
  }, [sitting, running]);
  // The clock counts only while the test is open.
  useEffect(() => {
    if (!running) return;
    let last = Date.now();
    const timer = setInterval(() => {
      const now = Date.now();
      const step = now - last;
      last = now;
      setSitting((s) => s && { ...s, elapsed: s.elapsed + step });
    }, 1000);
    return () => clearInterval(timer);
  }, [running]);

  const finish = () => {
    setFinished(true);
    setConfirming(false);
    setSaved(undefined);
    void keep(undefined);
  };
  useEffect(() => {
    if (running && sitting.limit && sitting.elapsed >= sitting.limit) finish();
  }, [sitting, running]);
  useEffect(() => {
    if (finished) {
      heading.current?.focus();
      void readHistory().catch(() => {});
    }
  }, [finished]);

  const matching = filterPool(pool, criteria, history.wrong, history.weak);
  const begin = (chosen: PoolItem[], size: number, limit: number, end: boolean, seed = newSeed()) => {
    setSitting(start(seed, build(chosen, size, seed), questions, limit * 60_000, end));
    setFinished(false);
    setSaved(undefined);
    setConfirming(false);
  };
  const preset = (which: Criteria['which'], size: number, limit: number) =>
    begin(filterPool(pool, { ...anything, which }, history.wrong, history.weak), size, limit, false);
  const leave = () => {
    setSitting(undefined);
    setFinished(false);
    // The last answer may have been stored after the result appeared.
    void readHistory().catch(() => {});
  };

  const view = (id: string, hide: boolean, onAnswer?: Parameters<typeof Question>[0]['onAnswer']) => (
    <Question
      key={`${sitting!.seed}-${id}-${finished}`}
      question={questions.get(id)!}
      image={images[id]}
      seed={sitting!.seed}
      mode="test"
      initial={sitting!.answers[id]}
      hideMarks={hide}
      {...(onAnswer && { onAnswer })}
    />
  );

  if (sitting && finished) {
    const r = results(sitting, questions);
    return (
      <>
        <section className="notice">
          <h2 ref={heading} tabIndex={-1}>Result: {r.percent}%</h2>
          <p>{r.answered} of {r.total} answered{r.selfRated > 0 ? `, ${r.selfRated} of them rated by you` : ''}. Time: {clock(sitting.elapsed)}.</p>
          {sitting.limit > 0 && sitting.elapsed >= sitting.limit && <p>Time ran out.</p>}
          <p className="muted">Test number {sitting.seed}.</p>
          <div className="row">
            <button type="button" className="primary" onClick={leave}>New test</button>
            <button type="button" onClick={() => begin(sitting.ids.map((id) => pool.find((p) => p.question.id === id)!), sitting.ids.length, sitting.limit / 60_000, sitting.atEnd, sitting.seed)}>
              Take this test again
            </button>
          </div>
        </section>
        {sitting.ids.map((id, i) => (
          <section key={id}>
            <h2>Question {i + 1}</h2>
            {sitting.answers[id] ? view(id, false) : (
              <div className="question">
                <h3>{questions.get(id)!.stem}</h3>
                <p><strong>Not answered.</strong> {questions.get(id)!.explanation}</p>
              </div>
            )}
          </section>
        ))}
      </>
    );
  }

  if (sitting) {
    const id = sitting.ids[sitting.at]!;
    const unanswered = sitting.ids.filter((q) => !sitting.answers[q]).length;
    const go = (at: number) => {
      setConfirming(false);
      setSitting({ ...sitting, at });
    };
    return (
      <>
        <h2>Question {sitting.at + 1} of {sitting.ids.length}</h2>
        {sitting.limit > 0 && <p role="timer" aria-label="Time left"><strong>Time left: {clock(sitting.limit - sitting.elapsed)}</strong></p>}
        {view(id, sitting.atEnd, (response) => setSitting((s) => s && { ...s, answers: { ...s.answers, [id]: response } }))}
        <div className="row">
          <button type="button" disabled={sitting.at === 0} onClick={() => go(sitting.at - 1)}>Previous</button>
          <button type="button" disabled={sitting.at === sitting.ids.length - 1} onClick={() => go(sitting.at + 1)}>Next</button>
          <button type="button" onClick={() => (unanswered && !confirming ? setConfirming(true) : finish())}>
            {confirming ? 'Yes, finish now' : 'Finish test'}
          </button>
        </div>
        <p aria-live="polite">{confirming ? `${unanswered} not answered. They will score 0.` : ''}</p>
      </>
    );
  }

  const choose = (label: string, field: keyof Criteria, choices: [string, string][]) => (
    <label className="stack">
      <span>{label}</span>
      <select value={criteria[field]} onChange={(e) => setCriteria({ ...criteria, [field]: e.target.value })}>
        {choices.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
      </select>
    </label>
  );
  const any = (values: string[]): [string, string][] => [['', 'Any'], ...unique(values).map((v): [string, string] => [v, readable(v)])];

  return (
    <>
      {problem && <p className="notice warning" role="status">{problem}</p>}
      {saved && (
        <section className="notice">
          <p><strong>You have a test in progress:</strong> {Object.keys(saved.answers).length} of {saved.ids.length} answered.</p>
          <div className="row">
            <button type="button" className="primary" onClick={() => { setSitting(saved); setFinished(false); setSaved(undefined); }}>Resume</button>
            <button type="button" onClick={() => { setSaved(undefined); void keep(undefined); }}>Abandon</button>
          </div>
        </section>
      )}
      <h2>Challenges</h2>
      <div className="row">
        <button type="button" disabled={!pool.length} onClick={() => preset('all', 5, 0)}>Quick five</button>
        <button type="button" disabled={!pool.length} onClick={() => preset('all', 5, 5)}>Against the clock</button>
        <button type="button" disabled={!history.wrong.size || !filterPool(pool, { ...anything, which: 'wrong' }, history.wrong, history.weak).length} onClick={() => preset('wrong', 10, 0)}>My mistakes</button>
      </div>
      <p className="muted">Quick five: no time limit. Against the clock: five questions in five minutes.</p>
      <h2>Make your own test</h2>
      {choose('Subject', 'subject', any(pool.flatMap((p) => p.subjects)))}
      {choose('Topic', 'topic', any(pool.flatMap((p) => p.topics)))}
      {choose('Difficulty', 'difficulty', any(pool.map((p) => p.question.difficulty)))}
      {choose('Format', 'format', any(pool.map((p) => p.question.format)))}
      {choose('Which questions', 'which', [['all', 'All'], ['wrong', 'Ones I got wrong last time'], ['weak', 'Weak concepts']])}
      <label className="stack">
        <span>Number of questions</span>
        <select value={count} onChange={(e) => setCount(Number(e.target.value))}>
          {[5, 10, 20, 50].map((n) => <option key={n} value={n}>Up to {n}</option>)}
        </select>
      </label>
      <label className="stack">
        <span>Time limit</span>
        <select value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>
          <option value={0}>No limit</option>
          {[1, 5, 10, 20, 30].map((n) => <option key={n} value={n}>{n} {n === 1 ? 'minute' : 'minutes'}</option>)}
        </select>
      </label>
      <label className="check">
        <input type="checkbox" checked={atEnd || minutes > 0} disabled={minutes > 0} onChange={(e) => setAtEnd(e.target.checked)} />
        Show marks only at the end
      </label>
      <p aria-live="polite">{matching.length} {matching.length === 1 ? 'question matches' : 'questions match'}.</p>
      {saved && <p className="muted">Starting a new test replaces the one in progress.</p>}
      <button type="button" className="primary" disabled={!matching.length} onClick={() => begin(matching, count, minutes, atEnd)}>Start test</button>
    </>
  );
}
