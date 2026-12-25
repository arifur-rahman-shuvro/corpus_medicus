import { dismiss, type StudyCatalogue } from '../../core/study-path';
import type { Suggestion } from '../../engines/recommend';

interface Props {
  suggestions: Suggestion[];
  catalogue: StudyCatalogue;
  /** Where to practise a suggestion that has no page of its own. */
  practise: string;
  revision: string;
  scope?: string | undefined;
  change: (work: () => Promise<unknown>) => void;
}

export default function Suggestions({ suggestions, catalogue, practise, revision, scope, change }: Props) {
  return (
    <ul className="links">
      {suggestions.map((s) => (
        <li key={s.key}>
          <p>
            <a href={s.key === 'due' ? revision : ((s.topicId && catalogue.pages[s.topicId]) || practise)}>{s.title}</a>
          </p>
          <p className="muted">{s.reason}</p>
          <button type="button" aria-label={`Not today: ${s.title}`} onClick={() => change(() => dismiss(s.key, scope))}>Not today</button>
        </li>
      ))}
    </ul>
  );
}
