import { describe, expect, it } from 'vitest';
import { cacheName, download, readableSize, sha256, type Cache, type Caches, type Scope } from '../../src/engines/downloads';
import { distance, suggest } from '../../src/engines/suggest';

class FakeCaches implements Caches {
  stores = new Map<string, Map<string, string>>();
  full = false;
  async open(name: string): Promise<Cache> {
    const store = this.stores.get(name) ?? new Map<string, string>();
    this.stores.set(name, store);
    return {
      put: async (url, response) => {
        if (this.full) throw new Error('QuotaExceededError');
        store.set(url, await response.text());
      },
      match: async (url) => (store.has(url) ? new Response(store.get(url)) : undefined),
    };
  }
  async delete(name: string) {
    return this.stores.delete(name);
  }
}

const files: Record<string, string> = { '/a': 'alpha', '/b': 'beta' };
const scope = async (): Promise<Scope> => ({
  id: 'topic.x',
  title: 'X',
  version: '1',
  bytes: 9,
  files: await Promise.all(
    Object.entries(files).map(async ([url, text]) => ({ url, bytes: text.length, hash: await sha256(new TextEncoder().encode(text).buffer) })),
  ),
});
const get = async (url: string) => new Response(files[url]);

describe('downloads', () => {
  it('saves every file, reports progress and leaves no temporary cache', async () => {
    const caches = new FakeCaches();
    const seen: number[] = [];
    await download(await scope(), caches, get, (done) => seen.push(done));
    expect(seen).toEqual([1, 2]);
    expect([...caches.stores.keys()]).toEqual([cacheName('topic.x')]);
    expect(caches.stores.get(cacheName('topic.x'))?.get('/b')).toBe('beta');
  });
  it.each([
    ['a lost connection', async (url: string) => (url === '/b' ? Promise.reject(new Error('offline')) : get(url)), /offline/],
    ['a server error', async (url: string) => (url === '/b' ? new Response('', { status: 500 }) : get(url)), /500/],
    ['a changed file', async (url: string) => (url === '/b' ? new Response('other') : get(url)), /did not match/],
  ])('keeps the earlier copy after %s', async (_, failing, message) => {
    const caches = new FakeCaches();
    await download(await scope(), caches, get);
    await expect(download(await scope(), caches, failing)).rejects.toThrow(message);
    expect([...caches.stores.keys()]).toEqual([cacheName('topic.x')]);
    expect(caches.stores.get(cacheName('topic.x'))?.size).toBe(2);
  });
  it('leaves nothing behind when storage is full', async () => {
    const caches = new FakeCaches();
    caches.full = true;
    await expect(download(await scope(), caches, get)).rejects.toThrow(/Quota/);
    expect(caches.stores.size).toBe(0);
  });
  it('shows sizes plainly', () => {
    expect([readableSize(10), readableSize(2048), readableSize(3 * 1024 * 1024)]).toEqual(['1 KB', '2 KB', '3.0 MB']);
  });
});

describe('spelling suggestions', () => {
  const terms = ['Demo topic: how a bicycle moves', 'simulation'];
  it('offers the closest known word', () => {
    expect(suggest('bycicle', terms)).toBe('bicycle');
    expect(suggest('Simulaton moves', terms)).toBe('simulation moves');
  });
  it('stays quiet for correct, short, partial or unrelated words', () => {
    for (const query of ['bicycle', 'bicy', 'ab', 'zzzzzzz', '']) expect(suggest(query, terms)).toBeUndefined();
  });
  it('measures edit distance', () => expect(distance('kitten', 'sitting')).toBe(3));
});
