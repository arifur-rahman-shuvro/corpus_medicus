import { useCallback, useState } from 'react';
import * as store from '../../core/store/records';
import { cacheName, download, type Scope } from '../../engines/downloads';
import { withBase } from '../../core/urls';
import { useStore } from '../study/useStore';

export interface Saved {
  scopeId: string;
  version: string;
  title: string;
  bytes: number;
}

export function useDownloads() {
  const load = useCallback(async () => {
    const saved: Saved[] = [];
    for (const row of (await store.all('downloads')) as unknown as Saved[]) {
      // The browser may have evicted the files; do not claim what is not there.
      if (await caches.has(cacheName(row.scopeId))) saved.push(row);
      else await store.remove('downloads', row.scopeId);
    }
    const scopes: Scope[] = await fetch(withBase('downloads.json')).then((r) => r.json()).then((r) => r.scopes, () => []);
    return { scopes, saved };
  }, []);
  const { data, error, change } = useStore(load);
  const [busy, setBusy] = useState<string>();

  const get = (scope: Scope) =>
    change(async () => {
      setBusy(`Downloading ${scope.title}…`);
      try {
        await download(scope, caches, (url) => fetch(url, { cache: 'no-store' }), (done, total) => setBusy(`Downloading ${scope.title}: ${done} of ${total}`));
        await store.saveDownload({ scopeId: scope.id, version: scope.version, title: scope.title, bytes: scope.bytes });
      } finally {
        setBusy(undefined);
      }
    });
  const drop = (scopeId: string) =>
    change(async () => {
      await caches.delete(cacheName(scopeId));
      await store.remove('downloads', scopeId);
    });
  return { data, error, busy, get, drop };
}
