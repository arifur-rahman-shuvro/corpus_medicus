/** Every read and write of personal data goes through here. Nothing leaves the device. */
import type { Rating } from '../../engines/assessment';
import { backedUp, makeBackup, merge, parseBackup, type Backup, type Data, type Row, type Table } from '../../engines/backup';
import { DAY, mastery, type Attempt, type Mastery } from '../../engines/mastery';
import { clampRetention, ratingFor } from '../../engines/rating';
import type { Schedule } from '../../engines/schedule';
import { Database, type Write } from './db';

export const APP_VERSION = '0.20.0';
export const HISTORY_DAYS = 180;

export interface Note extends Row { id: string; targetId: string; text: string }
export interface Bookmark extends Row { targetId: string; title: string }
export interface Highlight extends Row { id: string; targetId: string; quote: string; before: string; colour: string }
export interface Progress extends Row { targetId: string; title: string; state: string }
export interface Visit extends Row { id: string; targetId: string; title: string }
export interface Card extends Row { cardId: string; schedule: string }
export interface JournalEntry extends Row { id: string; date: string; text: string }

let database: Database | undefined;
export const db = (): Database => (database ??= new Database());
/** For tests. */
export const use = (next: Database): void => void (database = next);

const uuid = () => crypto.randomUUID();
export const all = async <T extends Row>(table: Table): Promise<T[]> => (await db().all(table)) as T[];
const put = (table: Table, row: Row) => db().write([{ table, put: [row] }]);
export const remove = (table: Table, key: string) => db().write([{ table, remove: [key] }]);

export async function setting(key: string): Promise<string | undefined> {
  return (await db().get('settings', key))?.['value'] as string | undefined;
}
export const setSetting = (key: string, value: string, now = Date.now()) => put('settings', { key, value, updated: now });
export const retention = async (): Promise<number> => clampRetention(Number((await setting('retention')) ?? 0.9));

export async function saveNote(targetId: string, text: string, id: string = uuid(), now = Date.now()): Promise<void> {
  if (text.trim()) await put('notes', { id, targetId, text: text.trim(), updated: now });
  else await remove('notes', id);
}
export async function toggleBookmark(targetId: string, title: string, now = Date.now()): Promise<boolean> {
  if (await db().get('bookmarks', targetId)) {
    await remove('bookmarks', targetId);
    return false;
  }
  await put('bookmarks', { targetId, title, updated: now });
  return true;
}
export const addHighlight = (h: { targetId: string; quote: string; before: string; colour: string }, now = Date.now()) =>
  put('highlights', { ...h, id: uuid(), updated: now });
export const setProgress = (targetId: string, title: string, state: string, now = Date.now()) =>
  put('progress', { targetId, title, state, updated: now });
export const addJournal = (date: string, text: string, now = Date.now()) =>
  put('journal', { id: uuid(), date, text: text.trim(), updated: now });

export const saveDownload = (d: { scopeId: string; version: string; title: string; bytes: number }, now = Date.now()) =>
  put('downloads', { ...d, state: 'ready', updated: now });

export async function visit(targetId: string, title: string, now = Date.now()): Promise<void> {
  // One history row per page per hour, so reloading does not flood the list.
  await put('history', { id: `${targetId}@${Math.floor(now / 3_600_000)}`, targetId, title, updated: now });
  const old = (await all<Visit>('history')).filter((v) => v.updated < now - HISTORY_DAYS * DAY);
  if (old.length) await db().write([{ table: 'history', remove: old.map((v) => v.id) }]);
}

const schedule = (card: Card): Schedule => JSON.parse(card.schedule) as Schedule;
export const dueAt = (card: Card): number => schedule(card).dueAt;

// Loaded only when something is scheduled, so reading pages stay light.
const load = () => import('../../engines/schedule');
type Scheduler = Awaited<ReturnType<Awaited<ReturnType<typeof load>>['scheduler']>>;
const fresh = (cardId: string, fsrs: Scheduler, now: number): Card => ({ cardId, schedule: JSON.stringify(fsrs.newCard(now)), updated: now });

export async function addCard(cardId: string, now = Date.now()): Promise<void> {
  const fsrs = await (await load()).scheduler(await retention());
  if (!(await db().get('cards', cardId))) await put('cards', fresh(cardId, fsrs, now));
}

/** Flashcards, missed questions and questions already being revised are scheduled. */
export async function recordAttempt(attempt: Omit<Attempt, 'id' | 'time'>, flashcard?: Rating, now = Date.now()): Promise<void> {
  // Built before the transaction: IndexedDB closes a transaction that waits on anything else.
  const { scheduler, ALGORITHM } = await load();
  const fsrs = await scheduler(await retention());
  const writes: Write[] = [{ table: 'attempts', put: [{ ...attempt, id: uuid(), time: now, updated: now }] }];
  const cardId = attempt.questionId;
  const existing = (await db().get('cards', cardId)) as Card | undefined;
  if (flashcard !== undefined || attempt.score < 1 || existing) {
    const rating = flashcard ?? ratingFor(attempt.score, attempt.confidence);
    const next = fsrs.review(schedule(existing ?? fresh(cardId, fsrs, now)), rating, now);
    writes.push(
      { table: 'cards', put: [{ cardId, schedule: JSON.stringify(next), updated: now }] },
      { table: 'reviews', put: [{ id: uuid(), cardId, rating, algorithm: ALGORITHM, updated: now }] },
    );
  }
  await db().write(writes);
}

export async function dueCards(now = Date.now()): Promise<Card[]> {
  return (await all<Card>('cards')).filter((c) => dueAt(c) <= now).sort((a, b) => dueAt(a) - dueAt(b));
}

export async function masteryByConcept(now = Date.now()): Promise<Record<string, Mastery>> {
  const attempts = (await all('attempts')) as unknown as Attempt[];
  const due = new Map((await all<Card>('cards')).map((c) => [c.cardId, dueAt(c)]));
  const byConcept = new Map<string, Attempt[]>();
  for (const a of attempts) for (const c of a.conceptIds) byConcept.set(c, [...(byConcept.get(c) ?? []), a]);
  return Object.fromEntries(
    [...byConcept].map(([concept, list]) => {
      const overdue = list.map((a) => due.get(a.questionId)).filter((t): t is number => t !== undefined && t < now);
      return [concept, mastery(list, now, overdue.length ? Math.min(...overdue) : undefined)];
    }),
  );
}

async function snapshot(): Promise<Data> {
  const data: Data = {};
  for (const name of backedUp) data[name] = await all(name);
  return data;
}

export async function exportBackup(now = Date.now()): Promise<Backup> {
  await setSetting('lastExport', String(now), now);
  return makeBackup(await snapshot(), APP_VERSION, now);
}

/** One transaction: either the whole file is applied or nothing changes. */
export async function importBackup(text: string, mode: 'merge' | 'replace'): Promise<void> {
  const { data } = parseBackup(text);
  const writes: Write[] = [];
  for (const name of backedUp) {
    const incoming = data[name] ?? [];
    writes.push(
      mode === 'replace'
        ? { table: name, clear: true, put: incoming }
        : { table: name, put: merge(name, await all(name), incoming) },
    );
  }
  await db().write(writes);
}

export const deleteAll = (): Promise<void> => db().write(backedUp.map((table) => ({ table, clear: true })));

/** True after 30 days of new data with no export. */
export async function backupDue(now = Date.now()): Promise<boolean> {
  const since = Number((await setting('lastExport')) ?? 0);
  const times: number[] = [];
  for (const name of backedUp) {
    if (name === 'settings') continue;
    for (const row of await all(name)) if (row.updated > since) times.push(row.updated);
  }
  return times.length > 0 && now - Math.min(...times) >= 30 * DAY;
}

export async function counts(): Promise<Record<string, number>> {
  const out: Record<string, number> = {};
  for (const name of backedUp) out[name] = await db().count(name);
  return out;
}

export type { Attempt };

/** Ask the browser not to evict data. It may refuse, so nothing relies on it. */
export const keepStorage = async (): Promise<boolean> => (await navigator.storage?.persist?.()) ?? false;
