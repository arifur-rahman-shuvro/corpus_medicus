import { useCallback } from 'react';
import { loadStudy, type StudyCatalogue } from '../../core/study-path';
import Suggestions from './Suggestions';
import { useStore } from './useStore';

/** The Home dashboard: what is due and what to do next. */
export default function Today({ catalogue, practise, revision }: { catalogue: StudyCatalogue; practise: string; revision: string }) {
  const load = useCallback(() => loadStudy(catalogue), []);
  const { data, error, change } = useStore(load);
  // If storage is blocked, Home still works; the Revision Center says why.
  if (error || !data) return null;
  return (
    <section aria-label="Today">
      <h2>Today</h2>
      {!data.started && data.suggestions.length === 0 ? (
        <p>Nothing studied on this device yet. <a href={practise}>Try some questions</a>.</p>
      ) : (
        <>
          <p>Cards due: {data.due.length}. <a href={revision}>Open the Revision Center</a></p>
          <Suggestions suggestions={data.suggestions.slice(0, 3)} catalogue={catalogue} practise={practise} revision={revision} change={change} />
        </>
      )}
    </section>
  );
}
