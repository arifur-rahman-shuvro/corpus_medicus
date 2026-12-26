import { useCallback } from 'react';
import * as store from '../../core/store/records';
import { loadStudy, type StudyCatalogue } from '../../core/study-path';
import Suggestions from './Suggestions';
import { useStore } from './useStore';

/** The Home dashboard: what is due and what to do next. */
interface Props {
  catalogue: StudyCatalogue;
  practise: string;
  revision: string;
  /** Page address for each target that has one, for "Continue". */
  pages: Record<string, string>;
}

const greeting = (hour: number) => (hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening');

export default function Today({ catalogue, practise, revision, pages }: Props) {
  const load = useCallback(async () => {
    const visits = (await store.all<store.Visit>('history')).sort((a, b) => b.updated - a.updated);
    // Only pages that still exist; an imported backup can name anything.
    const known = visits.filter((v) => Object.hasOwn(pages, v.targetId));
    const recent = known.filter((v, i) => known.findIndex((o) => o.targetId === v.targetId) === i);
    return { ...(await loadStudy(catalogue)), last: recent[0], recent: recent.slice(1, 4) };
  }, []);
  const { data, error, change } = useStore(load);
  const weak = (all: Awaited<ReturnType<typeof loadStudy>>['mastery']) =>
    Object.entries(all).filter(([id, m]) => Object.hasOwn(catalogue.concepts, id) && (m.state === 'weak' || m.state === 'needs revision')).slice(0, 3);
  // If storage is blocked, Home still works; the Revision Center says why.
  if (error) return null;
  // The frame is in the page from the start, so what follows does not jump when records arrive.
  if (!data) return <section className="today" aria-label="Today"><h2>Today</h2></section>;
  return (
    <section className="today" aria-label="Today">
      <h2>Today</h2>
      <p className="muted">{greeting(new Date().getHours())}. {data.started ? 'Here is where you are.' : 'This fills in as you study.'}</p>
      {data.last && (
        <p><a className="continue" href={pages[data.last.targetId]}>Continue: {data.last.title}</a></p>
      )}
      {!data.started && data.suggestions.length === 0 ? (
        !data.last && <p>Nothing studied on this device yet. <a href={practise}>Try some questions</a>.</p>
      ) : (
        <>
          <p className="panel">Cards due: {data.due.length}. <a href={revision}>Open the Revision Center</a></p>
          <Suggestions suggestions={data.suggestions.slice(0, 3)} catalogue={catalogue} practise={practise} revision={revision} change={change} />
        </>
      )}
      {weak(data.mastery).length > 0 && (
        <div className="panel">
          <h3>Needs attention</h3>
          <ul>
            {weak(data.mastery).map(([id, m]) => (
              <li key={id}><a href={practise}>{catalogue.concepts[id]}</a> <span className="muted">{m.state}: {m.reason}</span></li>
            ))}
          </ul>
        </div>
      )}
      {data.recent.length > 0 && (
        <div className="panel">
          <h3>Recently studied</h3>
          <ul>{data.recent.map((v) => <li key={v.id}><a href={pages[v.targetId]}>{v.title}</a></li>)}</ul>
        </div>
      )}
    </section>
  );
}
