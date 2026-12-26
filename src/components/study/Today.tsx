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

export default function Today({ catalogue, practise, revision, pages }: Props) {
  const load = useCallback(async () => {
    const visits = (await store.all<store.Visit>('history')).sort((a, b) => b.updated - a.updated);
    // Only pages that still exist; an imported backup can name anything.
    return { ...(await loadStudy(catalogue)), last: visits.find((v) => Object.hasOwn(pages, v.targetId)) };
  }, []);
  const { data, error, change } = useStore(load);
  // If storage is blocked, Home still works; the Revision Center says why.
  if (error || !data) return null;
  return (
    <section className="today" aria-label="Today">
      <h2>Today</h2>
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
    </section>
  );
}
