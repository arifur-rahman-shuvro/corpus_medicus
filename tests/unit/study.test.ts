import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Database, versions } from '../../src/core/store/db';
import * as store from '../../src/core/store/records';
import { MAX_BYTES, merge, parseBackup, parseSchedule } from '../../src/engines/backup';
import { counted, DAY, mastery, type Attempt } from '../../src/engines/mastery';
import { clampRetention, ratingFor } from '../../src/engines/rating';
import { scheduler } from '../../src/engines/schedule';

const NOW = Date.UTC(2026, 11, 24, 6);
const attempt = (over: Partial<Attempt> = {}): Attempt => ({
  id: 'x', questionId: 'q.a', questionVersion: 1, conceptIds: ['concept.a'], difficulty: 'beginner',
  score: 1, selfRated: false, seconds: 1, mode: 'practice', time: NOW, ...over,
});
/** Three different questions, spread over two days. */
const good = (over: Partial<Attempt> = {}) => [
  attempt({ questionId: 'q.a', time: NOW - DAY, ...over }),
  attempt({ questionId: 'q.b', ...over }),
  attempt({ questionId: 'q.c', ...over }),
];

describe('mastery', () => {
  const state = (list: Attempt[], overdue?: number) => mastery(list, NOW, overdue).state;
  it('covers every state', () => {
    expect(state([])).toBe('not started');
    expect(state(good().slice(0, 2))).toBe('learning');
    expect(state(good({ score: 0 }))).toBe('weak');
    expect(state(good())).toBe('mastered');
    expect(state(good(), NOW - 8 * DAY)).toBe('needs revision');
    expect(state(good(), NOW - 6 * DAY)).toBe('mastered');
    expect(state(good().map((a) => ({ ...a, time: a.time - 60 * DAY })))).toBe('needs revision');
    expect(state(good({ score: 0.7 }))).toBe('learning');
  });
  it('cannot be mastered from one sitting or after a confident mistake', () => {
    expect(state(good().map((a) => ({ ...a, time: NOW })))).toBe('learning');
    const list = [...good(), ...good({ time: NOW - 2 * DAY }), ...good({ time: NOW - 3 * DAY }), attempt({ questionId: 'q.d', score: 0, confidence: 'high' })];
    expect(mastery(list, NOW)).toMatchObject({ state: 'learning', reason: expect.stringContaining('confident') });
  });
  it('counts one try per question per day, the last ten only', () => {
    expect(counted([attempt({ score: 0 }), attempt({ time: NOW + 1000 })])).toHaveLength(1);
    expect(counted(Array.from({ length: 14 }, (_, i) => attempt({ questionId: `q.${i}` })))).toHaveLength(10);
  });
  it('weights self-rated and hard answers, and survives very old ones', () => {
    const wrong = attempt({ questionId: 'q.z', score: 0, difficulty: 'advanced' });
    expect(mastery([...good({ selfRated: true }), wrong], NOW).estimate).toBeLessThan(mastery([...good(), wrong], NOW).estimate!);
    expect(mastery(good().map((a) => ({ ...a, time: a.time - 100_000 * DAY })), NOW).estimate).toBe(1);
  });
});

describe('scheduling', () => {
  it('maps scores to ratings', () => {
    expect([ratingFor(0.4), ratingFor(0.5), ratingFor(1), ratingFor(1, 'high')]).toEqual(['again', 'hard', 'good', 'easy']);
  });
  it('keeps retention within its limits', () => {
    expect([clampRetention(0.5), clampRetention(1), clampRetention(Number.NaN)]).toEqual([0.8, 0.95, 0.9]);
  });
  it('spaces good answers further than failed ones, with a fixed clock', async () => {
    const fsrs = await scheduler();
    const card = fsrs.newCard(NOW);
    const easy = fsrs.review(card, 'easy', NOW);
    expect(easy.dueAt).toBeGreaterThan(fsrs.review(card, 'again', NOW).dueAt);
    const later = fsrs.review(JSON.parse(JSON.stringify(easy)), 'good', easy.dueAt);
    expect(later.dueAt - easy.dueAt).toBeGreaterThan(DAY);
    expect(() => parseSchedule(JSON.stringify(later))).not.toThrow();
    expect(() => parseSchedule('{')).toThrow(/revision card/);
    expect(() => parseSchedule('{"dueAt":1}')).toThrow(/revision card/);
  });
});

let databases = 0;
let database: Database;
const fresh = () => {
  database = new Database(`test-${databases++}`);
  store.use(database);
};
beforeEach(fresh);
afterEach(() => database.delete());

async function fill() {
  await store.saveNote('topic.a', ' A note ', undefined, NOW);
  await store.toggleBookmark('topic.a', 'Alpha', NOW);
  await store.addHighlight({ targetId: 'topic.a', quote: 'words', before: '', colour: 'yellow' }, NOW);
  await store.setProgress('topic.a', 'Alpha', 'done', NOW);
  await store.visit('topic.a', 'Alpha', NOW);
  await store.addJournal('2026-12-24', 'Studied', NOW);
  await store.recordAttempt(attempt({ score: 0 }), undefined, NOW);
  await store.recordAttempt(attempt({ questionId: 'q.card' }), 'good', NOW);
}

describe('records', () => {
  it('schedules missed questions and flashcards, not correct ones', async () => {
    await store.recordAttempt(attempt({ questionId: 'q.right' }), undefined, NOW);
    expect(await store.all('cards')).toHaveLength(0);
    await store.addCard('q.right', NOW);
    await store.addCard('q.right', NOW);
    expect(await store.dueCards(NOW)).toHaveLength(1);
    await store.recordAttempt(attempt({ questionId: 'q.right' }), undefined, NOW);
    expect(await store.dueCards(NOW)).toHaveLength(0);
    await fill();
    expect(await store.all('cards')).toHaveLength(3);
    expect(await store.all('reviews')).toHaveLength(3);
  });
  it('reports mastery by concept, including overdue cards', async () => {
    await fill();
    expect((await store.masteryByConcept(NOW))['concept.a']?.state).toBe('learning');
    await store.recordAttempt(attempt({ questionId: 'q.3' }), undefined, NOW);
    expect((await store.masteryByConcept(NOW + 30 * DAY))['concept.a']).toBeDefined();
  });
  it('edits and removes notes and bookmarks', async () => {
    await store.saveNote('topic.a', 'first', 'n1', NOW);
    await store.saveNote('topic.a', '  ', 'n1', NOW);
    expect(await store.all('notes')).toHaveLength(0);
    expect(await store.toggleBookmark('topic.a', 'A', NOW)).toBe(true);
    expect(await store.toggleBookmark('topic.a', 'A', NOW)).toBe(false);
  });
  it('keeps 180 days of history, one row an hour', async () => {
    await store.visit('topic.old', 'Old', NOW - 181 * DAY);
    await store.visit('topic.a', 'A', NOW);
    await store.visit('topic.a', 'A', NOW + 1000);
    expect((await store.all<store.Visit>('history')).map((v) => v.targetId)).toEqual(['topic.a']);
  });
  it('reminds about backup after 30 days of unsaved work', async () => {
    expect(await store.backupDue(NOW)).toBe(false);
    await store.saveNote('topic.a', 'x', 'n', NOW);
    expect(await store.backupDue(NOW + 29 * DAY)).toBe(false);
    expect(await store.backupDue(NOW + 30 * DAY)).toBe(true);
    await store.exportBackup(NOW + 30 * DAY);
    expect(await store.backupDue(NOW + 90 * DAY)).toBe(false);
  });
});

describe('backup', () => {
  it('restores every record on a clean database', async () => {
    await fill();
    const backup = await store.exportBackup(NOW);
    const before = await store.counts();
    await database.delete();
    fresh();
    await store.importBackup(JSON.stringify(backup), 'replace');
    expect(await store.counts()).toEqual(before);
    expect((await store.exportBackup(NOW)).data).toEqual(backup.data);
  });
  it('merges by newer record and replaces on request', async () => {
    await store.saveNote('topic.a', 'old', 'n1', NOW);
    const older = JSON.stringify(await store.exportBackup(NOW));
    await store.saveNote('topic.a', 'new', 'n1', NOW + 1);
    await store.saveNote('topic.b', 'only here', 'n2', NOW);
    await store.importBackup(older, 'merge');
    expect((await store.all<store.Note>('notes')).map((n) => n.text)).toEqual(['new', 'only here']);
    await store.importBackup(older, 'replace');
    expect((await store.all<store.Note>('notes')).map((n) => n.text)).toEqual(['old']);
    expect(merge('notes', [], [{ id: 'a', updated: 1 }])).toHaveLength(1);
  });
  it('refuses damaged or foreign files and changes nothing', async () => {
    await fill();
    const file = await store.exportBackup(NOW);
    const before = await store.counts();
    const bad = (change: object) => JSON.stringify({ ...file, ...change });
    for (const [text, message] of [
      [JSON.stringify(file).slice(0, 100), /not valid JSON/],
      ['x'.repeat(MAX_BYTES + 1), /larger than 50 MB/],
      ['[]', /not a Corpus Medicus backup/],
      [bad({ format: 'other' }), /not a Corpus Medicus backup/],
      [bad({ formatVersion: 2 }), /different version/],
      [bad({ data: { secrets: [] } }), /unknown part/],
      [bad({ data: { notes: {} } }), /unknown part/],
      [bad({ data: { notes: [{ id: 'a', targetId: 't', text: 5, updated: 1 }] } }), /damaged record/],
      [bad({ data: { attempts: [{ ...file.data['attempts']![0], conceptIds: [1] }] } }), /damaged record/],
      [bad({ data: { cards: [{ cardId: 'c', schedule: '{}', updated: 1 }] } }), /revision card/],
    ] as const) {
      await expect(store.importBackup(text, 'replace')).rejects.toThrow(message);
    }
    expect(await store.counts()).toEqual(before);
    expect(parseBackup(bad({ created: 'nonsense', appVersion: undefined })).counts['notes']).toBe(1);
  });
  it('deletes everything', async () => {
    await fill();
    await store.deleteAll();
    expect(Object.values(await store.counts()).every((n) => n === 0)).toBe(true);
  });
});

describe('database versions', () => {
  it('keeps data through an upgrade and rolls back a failed one', async () => {
    await fill();
    database.close();
    const broken = new Database(database.name, [...versions, () => { throw new Error('bad upgrade'); }]);
    await expect(broken.count('notes')).rejects.toBeDefined();
    // Stands in for the next release: a new version on top of the released ones.
    const next = new Database(database.name, [...versions, (db) => db.createObjectStore('later')]);
    expect(await next.count('notes')).toBe(1);
    expect(await next.count('attempts')).toBe(2);
    next.close();
  });
  it('builds a new database straight to the latest version', async () => {
    expect(await database.all('notes')).toEqual([]);
    expect(await database.get('notes', 'none')).toBeUndefined();
  });
  it('writes all or nothing', async () => {
    await expect(database.write([
      { table: 'notes', put: [{ id: 'n', updated: 1 }] },
      { table: 'bookmarks', put: [{ updated: 1 }] },
    ])).rejects.toBeDefined();
    expect(await database.count('notes')).toBe(0);
  });
});
