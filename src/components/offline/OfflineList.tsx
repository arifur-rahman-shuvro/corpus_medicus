import { withBase } from '../../core/urls';
import { useDownloads } from './useDownloads';

export default function OfflineList() {
  const { data } = useDownloads();
  if (!data) return null;
  return (
    <>
      <h2>Your downloads</h2>
      {data.saved.length === 0 ? (
        <p className="muted">Nothing downloaded yet.</p>
      ) : (
        <ul>
          {data.saved.map((s) => {
            const page = data.scopes.find((x) => x.id === s.scopeId)?.files.find((f) => f.url.endsWith('/'))?.url;
            return <li key={s.scopeId}>{page && !s.scopeId.startsWith('subject.') ? <a href={page}>{s.title}</a> : s.title}</li>;
          })}
        </ul>
      )}
      <p><a href={withBase('')}>Home</a> · <a href={withBase('search')}>Search</a></p>
    </>
  );
}
