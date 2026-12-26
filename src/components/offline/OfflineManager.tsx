import { useEffect, useState } from 'react';
import { readableSize } from '../../engines/downloads';
import { withBase } from '../../core/urls';
import type { InstallPrompt } from '../../core/pwa';
import { useDownloads } from './useDownloads';

/** Remove the app's own caches and worker. Notes and progress live elsewhere and are kept. */
async function repair(): Promise<void> {
  for (const registration of await navigator.serviceWorker.getRegistrations()) {
    if (registration.scope.endsWith(withBase(''))) await registration.unregister();
  }
  for (const name of await caches.keys()) if (name.startsWith('cm-')) await caches.delete(name);
  location.reload();
}

export default function OfflineManager() {
  const { data, error, busy, get, drop } = useDownloads();
  const [prompt, setPrompt] = useState<InstallPrompt>();
  const [usage, setUsage] = useState<number>();

  useEffect(() => {
    const read = () => setPrompt(window.cmInstall);
    read();
    addEventListener('cm:installable', read);
    return () => removeEventListener('cm:installable', read);
  }, []);
  useEffect(() => void navigator.storage?.estimate?.().then((e) => setUsage(e.usage)), [data]);

  const subjects = data?.scopes ?? [];
  return (
    <>
      <h2>Install the app</h2>
      {prompt ? (
        <button type="button" className="primary" onClick={() => prompt.prompt().then(() => { window.cmInstall = undefined; setPrompt(undefined); })}>Install Corpus Medicus</button>
      ) : (
        <p className="muted">On Android Chrome, open the ⋮ menu and choose “Install app” or “Add to Home screen”. On an iPhone, use Share, then “Add to Home Screen”. If it is already installed, there is nothing to do.</p>
      )}

      <h2>Repair</h2>
      <p className="muted">If pages look stuck or broken, this clears downloaded and cached files and reloads. Your notes and progress are kept.</p>
      <button type="button" onClick={() => void repair()}>Repair app files</button>

      <h2>Downloads</h2>
      {usage !== undefined && <p>This site uses about {readableSize(usage)} on this device.</p>}
      {data && subjects.length === 0 && <p className="muted">Nothing can be downloaded yet.</p>}
      <ul>
        {subjects.map((scope) => {
          const saved = data!.saved.find((s) => s.scopeId === scope.id);
          return (
            <li key={scope.id}>
              {scope.title} ({readableSize(scope.bytes)}){saved ? ', saved' : ''}{' '}
              {(!saved || saved.version !== scope.version) && (
                <button type="button" disabled={busy !== undefined} onClick={() => get(scope)} aria-label={`${saved ? 'Update' : 'Download'} ${scope.title}`}>{saved ? 'Update' : 'Download'}</button>
              )}
              {saved && <button type="button" onClick={() => drop(scope.id)} aria-label={`Remove ${scope.title}`}>Remove</button>}
            </li>
          );
        })}
      </ul>
      <p role="status" className="muted">{busy}</p>
      {error && <p role="alert" className="notice warning">Download failed, nothing was changed. {error}</p>}
    </>
  );
}
