/** Plain script rather than React, to keep the search page light. */
import { suggest } from '../engines/suggest';
import { all, setting, setSetting, type Highlight, type Note } from './store/records';
import { withBase } from './urls';

interface Hit {
  url: string;
  excerpt: string;
  meta: { title?: string };
  content?: string;
}
interface Pagefind {
  init(): Promise<void>;
  filters(): Promise<Record<string, Record<string, number>>>;
  search(query: string, options: { filters: Record<string, string> }): Promise<{ results: { data(): Promise<Hit> }[] }>;
}

const form = document.querySelector<HTMLFormElement>('#search')!;
const input = form.querySelector('input')!;
const status = document.querySelector('#status')!;
const list = document.querySelector('#results')!;
const filters = document.querySelector('#filters')!;
const mine = document.querySelector<HTMLElement>('#mine')!;
const recent = document.querySelector<HTMLElement>('#recent')!;

const element = <K extends keyof HTMLElementTagNameMap>(tag: K, text?: string): HTMLElementTagNameMap[K] => {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
};
const link = (href: string, text: string) => Object.assign(element('a', text), { href });

/** Pagefind marks matches with <mark>; rebuild them as elements rather than trusting markup. */
function excerpt(html: string): HTMLElement {
  const p = element('p');
  const parsed = new DOMParser().parseFromString(html, 'text/html');
  for (const node of parsed.body.childNodes) {
    p.append(node.nodeName === 'MARK' ? element('mark', node.textContent ?? '') : (node.textContent ?? ''));
  }
  return p;
}

let engine: Promise<Pagefind> | undefined;
const pagefind = () =>
  (engine ??= (async () => {
    const found = (await import(/* @vite-ignore */ withBase('pagefind/pagefind.js'))) as Pagefind;
    await found.init();
    return found;
  })().catch((error: unknown) => {
    engine = undefined;
    throw error;
  }));

async function showFilters(): Promise<void> {
  for (const [name, values] of Object.entries(await (await pagefind()).filters())) {
    const label = element('label');
    label.className = 'stack';
    const select = element('select');
    select.name = name;
    select.append(new Option('Any', ''), ...Object.keys(values).map((v) => new Option(v, v)));
    label.append(element('span', name[0]!.toUpperCase() + name.slice(1)), select);
    filters.append(label);
  }
}

async function searches(): Promise<string[]> {
  try {
    const saved: unknown = JSON.parse((await setting('searches')) ?? '[]');
    return Array.isArray(saved) ? saved.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}
async function showRecent(): Promise<void> {
  const items = await searches();
  recent.hidden = items.length === 0;
  recent.querySelector('ul')!.replaceChildren(
    ...items.map((query) => {
      const li = element('li');
      const button = element('button', query);
      button.type = 'button';
      button.onclick = () => {
        input.value = query;
        form.requestSubmit();
      };
      li.append(button);
      return li;
    }),
  );
}

/** Your own notes are searched on the device, never added to the site index. */
async function searchNotes(query: string): Promise<void> {
  const needle = query.toLocaleLowerCase('en');
  const found = [
    ...(await all<Note>('notes')).map((n) => ({ target: n.targetId, text: n.text })),
    ...(await all<Highlight>('highlights')).map((h) => ({ target: h.targetId, text: h.quote })),
  ].filter((x) => x.text.toLocaleLowerCase('en').includes(needle));
  mine.hidden = found.length === 0;
  mine.querySelector('ul')!.replaceChildren(
    ...found.map((x) => {
      const li = element('li', `${x.text} `);
      li.append(link(withBase('my-learning'), '(open your learning space)'));
      return li;
    }),
  );
}

async function run(query: string): Promise<void> {
  list.replaceChildren();
  status.textContent = 'Searching…';
  const chosen = Object.fromEntries([...filters.querySelectorAll('select')].filter((s) => s.value).map((s) => [s.name, s.value]));
  try {
    const { results } = await (await pagefind()).search(query, { filters: chosen });
    const hits = await Promise.all(results.slice(0, 20).map((r) => r.data()));
    status.textContent = `${results.length} result${results.length === 1 ? '' : 's'}.`;
    for (const hit of hits) {
      const li = element('li');
      li.append(link(hit.url, hit.meta.title ?? hit.url), excerpt(hit.excerpt));
      list.append(li);
    }
    // Pagefind may match a mistyped word to a shorter one, so look for the words themselves.
    const words = query.toLocaleLowerCase('en').split(/\s+/);
    const literal = hits.some((h) => words.every((w) => `${h.meta.title} ${h.content}`.toLocaleLowerCase('en').includes(w)));
    if (!literal) {
      const terms = (await fetch(withBase('search-terms.json')).then((r) => r.json(), () => [])) as string[];
      const better = suggest(query, terms);
      if (better) {
        const button = element('button', `Did you mean “${better}”?`);
        button.type = 'button';
        button.onclick = () => {
          input.value = better;
          form.requestSubmit();
        };
        status.append(' ', button);
      }
    }
  } catch {
    status.textContent = 'Search could not load. Connect once so it can be saved for offline use.';
  }
  // Storage may be blocked (private windows); site search still works without it.
  try {
    await searchNotes(query);
    const items = [query, ...(await searches()).filter((q) => q !== query)].slice(0, 20);
    await setSetting('searches', JSON.stringify(items));
    await showRecent();
  } catch {
    mine.hidden = true;
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const query = input.value.trim();
  if (query) void run(query);
});
recent.querySelector(':scope > button')!.addEventListener('click', () => void setSetting('searches', '[]').then(showRecent));
void showFilters().catch(() => {});
void showRecent().catch(() => {});
form.hidden = false;
// Quick find hands its words over in the address.
const asked = new URLSearchParams(location.search).get('q')?.trim();
if (asked) {
  input.value = asked;
  void run(asked);
}
