/** Top bar behaviour: quick find, theme switch, menu collapse and the offline mark. */
const root = document.documentElement;
const get = (id: string) => document.getElementById(id)!;
const keep = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage blocked: the choice lasts for this page only */
  }
};

const palette = get('palette') as HTMLDialogElement;
const input = get('palette-input') as HTMLInputElement;
const search = get('palette-search') as HTMLAnchorElement;
const searchHref = search.getAttribute('href')!;
const rows = [...palette.querySelectorAll<HTMLLIElement>('li')];
const shown = () => rows.filter((r) => !r.hidden).map((r) => r.querySelector('a')!);

function filter(): void {
  const query = input.value.trim().toLowerCase();
  for (const row of rows) row.hidden = !row.dataset['name']!.includes(query);
  search.textContent = query ? `Search lessons and notes for “${input.value.trim()}”` : 'Search lessons and notes';
  search.setAttribute('href', query ? `${searchHref}?q=${encodeURIComponent(input.value.trim())}` : searchHref);
}

function open(): void {
  if (palette.open) return;
  input.value = '';
  filter();
  palette.showModal();
  input.focus();
}

get('open-palette').addEventListener('click', open);
input.addEventListener('input', filter);
addEventListener('keydown', (event) => {
  if (event.key.toLowerCase() === 'k' && (event.ctrlKey || event.metaKey)) {
    event.preventDefault();
    open();
  }
});
palette.addEventListener('keydown', (event) => {
  const links = [...shown(), search];
  const at = links.indexOf(document.activeElement as HTMLAnchorElement);
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    const step = event.key === 'ArrowDown' ? 1 : -1;
    links[at < 0 ? (step > 0 ? 0 : links.length - 1) : (at + step + links.length) % links.length]!.focus();
  } else if (event.key === 'Enter' && event.target === input) {
    event.preventDefault();
    links[0]!.click();
  }
});

get('theme-toggle').addEventListener('click', () => {
  const dark = root.dataset['theme'] ? root.dataset['theme'] === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  const next = dark ? 'light' : 'dark';
  root.dataset['theme'] = next;
  keep('cm:theme', next);
  const choice = document.querySelector<HTMLInputElement>(`input[name="theme"][value="${next}"]`);
  if (choice) choice.checked = true;
});

const collapse = get('collapse');
function setMenu(narrow: boolean): void {
  root.classList.toggle('narrow-menu', narrow);
  collapse.setAttribute('aria-pressed', String(narrow));
}
let stored: string | null = null;
try {
  stored = localStorage.getItem('cm:menu');
} catch {
  /* storage blocked */
}
setMenu(stored === 'narrow');
collapse.addEventListener('click', () => {
  const narrow = !root.classList.contains('narrow-menu');
  setMenu(narrow);
  keep('cm:menu', narrow ? 'narrow' : 'wide');
});

const net = get('net');
const mark = () => (net.textContent = navigator.onLine ? '' : 'Offline');
addEventListener('online', mark);
addEventListener('offline', mark);
mark();
