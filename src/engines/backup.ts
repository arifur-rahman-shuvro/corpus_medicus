/** Backup file format, validation and merging. Rules: docs/architecture/LOCAL_DATA.md. */
export const FORMAT = 'corpus-medica-backup';
export const FORMAT_VERSION = 1;
export const MAX_BYTES = 50 * 1024 * 1024;

type Kind = 'string' | 'number' | 'boolean' | 'strings';

/** Table name → key field, and the fields every record must carry. */
export const tables = {
  notes: { key: 'id', fields: { targetId: 'string', text: 'string' } },
  bookmarks: { key: 'targetId', fields: { title: 'string' } },
  highlights: { key: 'id', fields: { targetId: 'string', quote: 'string', before: 'string', colour: 'string' } },
  progress: { key: 'targetId', fields: { title: 'string', state: 'string' } },
  history: { key: 'id', fields: { targetId: 'string', title: 'string' } },
  attempts: { key: 'id', fields: { questionId: 'string', questionVersion: 'number', conceptIds: 'strings', difficulty: 'string', score: 'number', selfRated: 'boolean', time: 'number' } },
  cards: { key: 'cardId', fields: { schedule: 'string' } },
  reviews: { key: 'id', fields: { cardId: 'string', rating: 'string', algorithm: 'string' } },
  journal: { key: 'id', fields: { date: 'string', text: 'string' } },
  downloads: { key: 'scopeId', fields: {} },
  settings: { key: 'key', fields: { value: 'string' } },
} as const satisfies Record<string, { key: string; fields: Record<string, Kind> }>;

export type Table = keyof typeof tables;
export const tableNames = Object.keys(tables) as Table[];
/** Downloads describe this device's caches, so backups leave them out. */
export const backedUp = tableNames.filter((t) => t !== 'downloads');

export type Row = Record<string, unknown> & { updated: number };
export type Data = Record<string, Row[]>;
export interface Backup {
  format: typeof FORMAT;
  formatVersion: number;
  appVersion: string;
  created: string;
  data: Data;
  counts: Record<string, number>;
}

export const makeBackup = (data: Data, appVersion: string, now: number): Backup => ({
  format: FORMAT,
  formatVersion: FORMAT_VERSION,
  appVersion,
  created: new Date(now).toISOString(),
  data,
  counts: Object.fromEntries(Object.entries(data).map(([name, rows]) => [name, rows.length])),
});

const is = (value: unknown, kind: Kind): boolean =>
  kind === 'strings'
    ? Array.isArray(value) && value.every((v) => typeof v === 'string')
    : typeof value === kind && (kind !== 'number' || Number.isFinite(value));

const object = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Throws a message fit to show the learner; nothing is written unless every record passes. */
export function parseBackup(text: string): Backup {
  if (text.length > MAX_BYTES) throw new Error('The file is larger than 50 MB.');
  let file: unknown;
  try {
    file = JSON.parse(text);
  } catch {
    throw new Error('The file is not valid JSON. It may be damaged or cut short.');
  }
  if (!object(file) || file['format'] !== FORMAT || !object(file['data'])) throw new Error('This is not a Corpus Medicus backup.');
  if (file['formatVersion'] !== FORMAT_VERSION) throw new Error('This backup is from a different version of the app.');

  const data: Data = {};
  for (const [name, rows] of Object.entries(file['data'])) {
    if (!(backedUp as string[]).includes(name) || !Array.isArray(rows)) throw new Error(`The file has an unknown part: ${name}.`);
    const { key, fields } = tables[name as Table];
    for (const row of rows) {
      const good =
        object(row) &&
        is(row[key], 'string') &&
        is(row['updated'], 'number') &&
        Object.entries(fields).every(([field, kind]) => is(row[field], kind as Kind));
      if (!good) throw new Error(`The file has a damaged record in ${name}.`);
      if (name === 'cards') parseSchedule(row['schedule'] as string);
    }
    data[name] = rows as Row[];
  }
  return makeBackup(data, String(file['appVersion'] ?? ''), Date.parse(String(file['created'])) || 0);
}

export function parseSchedule(text: string): void {
  let s: unknown;
  try {
    s = JSON.parse(text);
  } catch {
    s = undefined;
  }
  const numbers = ['dueAt', 'stability', 'stabilityFast', 'difficulty', 'state', 'reps', 'lapses', 'scheduledDays', 'learningStep'];
  const good =
    object(s) &&
    numbers.every((n) => is(s[n], 'number')) &&
    (s['lastReviewAt'] === null || is(s['lastReviewAt'], 'number')) &&
    is(s['scheduleStatus'], 'string') &&
    is(s['cardId'], 'string');
  if (!good) {
    throw new Error('The file has a damaged revision card.');
  }
}

/** Records to write when merging: new keys, and newer copies of existing ones. Nothing is removed. */
export function merge(table: Table, current: readonly Row[], incoming: readonly Row[]): Row[] {
  const { key } = tables[table];
  const have = new Map(current.map((r) => [r[key], r.updated]));
  return incoming.filter((r) => r.updated > (have.get(r[key]) ?? -Infinity));
}
