import { useCallback, useState } from 'react';
// Types only: the build-time code would bring the content schema into the browser.
import type { LibrarySubject } from '../../core/library';
import { loadPathway, loadProgress, type Curriculum } from '../../core/study-path';
import { useStore } from '../study/useStore';

interface Props {
  subjects: LibrarySubject[];
  curricula: Curriculum[];
  revision: string;
  scope?: string;
}
const categories = ['preclinical', 'paraclinical', 'clinical'] as const;
const titles = { preclinical: 'Preclinical', paraclinical: 'Paraclinical', clinical: 'Clinical' };

/** The list is in the page itself; the learner's marks and study path are added once read. */
export default function Library({ subjects, curricula, revision, scope }: Props) {
  const load = useCallback(async () => ({ pathway: await loadPathway(scope), progress: await loadProgress() }), [scope]);
  const { data } = useStore(load);
  const path = curricula.find((c) => c.id === data?.pathway.curriculum);
  const [query, setQuery] = useState('');
  const [only, setOnly] = useState<(typeof categories)[number]>();
  const needle = query.trim().toLowerCase();
  const matching = subjects.flatMap((s) => {
    if (only && s.category !== only) return [];
    if (!needle || s.name.toLowerCase().includes(needle)) return [s];
    const topics = s.topics.filter((t) => t.title.toLowerCase().includes(needle));
    return topics.length ? [{ ...s, topics }] : [];
  });
  const unmapped = (ids: string[]) => path && !ids.some((id) => path.targets.includes(id));

  return (
    <>
      {data && (
        <p className="muted">
          {path ? `Study path: ${path.name}. Topics it does not include are labelled, not hidden. ` : 'No study path chosen. '}
          <a href={revision}>{path ? 'Change it' : 'Choose one'}</a>
        </p>
      )}
      <div className="filters">
        <label className="stack">
          <span>Find a subject or topic</span>
          <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <div className="row" role="group" aria-label="Stage">
          {categories.map((c) => (
            <button key={c} type="button" aria-pressed={only === c} onClick={() => setOnly(only === c ? undefined : c)}>{titles[c]}</button>
          ))}
        </div>
      </div>
      {matching.length === 0 && <p role="status">No subject or topic matches.</p>}
      {categories.map((category) => {
        const group = matching.filter((s) => s.category === category);
        return group.length === 0 ? null : (
          <section key={category} aria-label={titles[category]} className={`cat cat-${category}`}>
            <h2>{titles[category]}</h2>
            {group.map((s) => (
              <section key={s.id} className="subject">
                <h3>{s.name}</h3>
                <p>{s.description}</p>
                {s.related.length > 0 && <p className="muted">Related: {s.related.join(', ')}</p>}
                {s.topics.length === 0 ? (
                  <p className="muted">No topics yet.</p>
                ) : (
                  <ul className="links">
                    {s.topics.map((t) => (
                      <li key={t.id}>
                        <p>
                          <a href={t.href}>{t.title}</a>{' '}
                          <span className="muted">
                            {[t.difficulty, data?.progress[t.id] !== 'not started' && data?.progress[t.id], unmapped([t.id, ...t.conceptIds]) && 'not mapped'].filter(Boolean).join(' · ')}
                          </span>
                        </p>
                        {t.before.length > 0 && (
                          <p className="muted">Before this: {t.before.map((b, i) => <span key={b.href + i}>{i > 0 && ', '}<a href={b.href}>{b.title}</a></span>)}</p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </section>
        );
      })}
    </>
  );
}
