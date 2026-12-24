/** Verified offline downloads. A scope is switched in only when every file has arrived intact. */
export interface FileEntry {
  url: string;
  hash: string;
  bytes: number;
}
export interface Scope {
  id: string;
  title: string;
  version: string;
  bytes: number;
  files: FileEntry[];
}
export interface Cache {
  put(url: string, response: Response): Promise<void>;
  match(url: string): Promise<Response | undefined>;
}
export interface Caches {
  open(name: string): Promise<Cache>;
  delete(name: string): Promise<boolean>;
}

export const cacheName = (scopeId: string): string => `cm-dl-${scopeId}`;
const temporary = (scopeId: string): string => `cm-tmp-${scopeId}`;

export async function sha256(data: ArrayBuffer): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function download(
  scope: Scope,
  caches: Caches,
  get: (url: string) => Promise<Response>,
  progress: (done: number, total: number) => void = () => {},
): Promise<void> {
  const temp = temporary(scope.id);
  await caches.delete(temp);
  try {
    const staging = await caches.open(temp);
    for (const [i, file] of scope.files.entries()) {
      const response = await get(file.url);
      if (!response.ok) throw new Error(`Could not fetch ${file.url} (${response.status}).`);
      const body = await response.arrayBuffer();
      if ((await sha256(body)) !== file.hash) throw new Error('A file did not match. The site may have just been updated; reload and try again.');
      await staging.put(file.url, new Response(body, { headers: response.headers }));
      progress(i + 1, scope.files.length);
    }
    // Everything is verified; only now replace any earlier copy.
    await caches.delete(cacheName(scope.id));
    const final = await caches.open(cacheName(scope.id));
    for (const file of scope.files) await final.put(file.url, (await staging.match(file.url))!);
  } finally {
    await caches.delete(temp);
  }
}

export const readableSize = (bytes: number): string =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
