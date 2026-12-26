import { useCallback, useState } from 'react';
import type { Question as Model } from '../../core/content/questions';
import { loadStudy, pathFields, savePathway, type Pathway, type StudyCatalogue } from '../../core/study-path';
import Due from './Due';
import Suggestions from './Suggestions';
import { useStore } from './useStore';

interface Props {
  catalogue: StudyCatalogue;
  questions: Model[];
  image: { src: string; alt: string };
  practise: string;
  scope?: string;
}
const labels: Record<(typeof pathFields)[number], string> = {
  country: 'Country',
  system: 'Education system',
  institution: 'Institution',
  curriculum: 'Curriculum or exam',
  year: 'Year of study',
  goals: 'Your goals',
};

export default function RevisionCenter({ catalogue, questions, image, practise, scope }: Props) {
  const load = useCallback(() => loadStudy(catalogue, scope), [scope]);
  const { data, error, change } = useStore(load);
  const [draft, setDraft] = useState<Pathway>();
  const [saved, setSaved] = useState(false);

  if (!data) return error ? <p role="alert" className="notice warning">Your browser did not let the app read your data: {error}</p> : <p>Loading…</p>;
  const path = draft ?? data.pathway;
  const set = (field: keyof Pathway, value: string) => {
    setDraft({ ...path, [field]: value });
    setSaved(false);
  };
  const concepts = Object.entries(data.mastery).filter(([id]) => catalogue.concepts[id]);

  return (
    <>
      {error && <p role="alert" className="notice warning">{error}</p>}
      <section className="panel">
      <h2>Due now: {data.due.length}</h2>
      {data.due.length === 0 && <p className="muted">No cards are due.</p>}
      <Due due={data.due} questions={questions} image={image} onSaved={() => change(async () => {})} />

      </section>

      <section className="panel">
      <h2>Suggested next</h2>
      {data.suggestions.length === 0 ? (
        <p className="muted">Nothing to suggest yet. <a href={practise}>Answer some questions</a> and weak spots will show here.</p>
      ) : (
        <Suggestions suggestions={data.suggestions} catalogue={catalogue} practise={practise} revision="#main" scope={scope} change={change} />
      )}

      </section>

      <section className="panel">
      <h2>Your concepts</h2>
      {concepts.length === 0 ? (
        <p className="muted">Nothing yet.</p>
      ) : (
        <ul>{concepts.map(([id, m]) => <li key={id}><strong>{catalogue.concepts[id]}: {m.state}</strong> ({m.reason})</li>)}</ul>
      )}

      </section>

      <section className="panel">
      <h2>Your study path</h2>
      <p className="muted">Saved only on this device. The curriculum choice changes what is suggested first; the other boxes are your own record. Nothing is ever hidden.</p>
      {pathFields.map((field) => (
        <label key={field} className="stack">
          <span>{labels[field]}</span>
          {field === 'curriculum' ? (
            <select value={path.curriculum ?? ''} onChange={(e) => set(field, e.target.value)}>
              <option value="">None chosen</option>
              {catalogue.curricula.map((c) => (
                <option key={c.id} value={c.id}>{c.name}, {c.version}{c.status === 'verified' ? '' : ' (not verified)'}</option>
              ))}
            </select>
          ) : (
            <input type="text" value={path[field] ?? ''} onChange={(e) => set(field, e.target.value)} />
          )}
        </label>
      ))}
      {catalogue.curricula.length === 0 && <p className="muted">No curriculum has been added yet.</p>}
      <div className="row">
        <button type="button" disabled={!draft} onClick={() => change(async () => {
          await savePathway(path, scope);
          setDraft(undefined);
          setSaved(true);
        })}>Save study path</button>
        <span aria-live="polite">{saved ? 'Saved on this device.' : ''}</span>
      </div>
      </section>
    </>
  );
}
