import { readableSize } from '../../engines/downloads';
import { useDownloads } from './useDownloads';

export default function DownloadButton({ scopeId }: { scopeId: string }) {
  const { data, error, busy, get, drop } = useDownloads();
  const scope = data?.scopes.find((s) => s.id === scopeId);
  // Holds its place from the first paint, so the page does not jump when the size arrives.
  if (!scope) return <div className="download" />;
  const saved = data!.saved.find((s) => s.scopeId === scopeId);
  return (
    <div className="download">
      <div className="row">
        {(!saved || saved.version !== scope.version) && (
          <button type="button" disabled={busy !== undefined} onClick={() => get(scope)}>
            {saved ? 'Update download' : 'Download for offline'} ({readableSize(scope.bytes)})
          </button>
        )}
        {saved && <button type="button" onClick={() => drop(scopeId)}>Remove download</button>}
      </div>
      <p role="status" className="muted">{busy ?? (saved ? 'Available offline.' : '')}</p>
      {error && <p role="alert" className="notice warning">Download failed, nothing was changed. {error}</p>}
    </div>
  );
}
