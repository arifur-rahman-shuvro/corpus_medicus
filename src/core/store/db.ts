/**
 * A thin layer over IndexedDB. Dexie was planned but pushed lesson pages past the script budget
 * (ADR-004 amendment), and the app only needs keyed tables and atomic writes.
 */
import { tables, tableNames, type Row, type Table } from '../../engines/backup';

export const DB_NAME = 'corpus-medica.v1';

export type Upgrade = (db: IDBDatabase, transaction: IDBTransaction) => void;

/**
 * One entry per schema version, oldest first. Never edit a released entry: add another,
 * with a migration test from each earlier one.
 */
export const versions: Upgrade[] = [
  (db) => {
    for (const name of tableNames) db.createObjectStore(name, { keyPath: tables[name].key });
  },
];

export interface Write {
  table: Table;
  clear?: boolean;
  put?: readonly Row[];
  remove?: readonly string[];
}

const done = <T>(request: IDBRequest<T>): Promise<T> =>
  new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

export class Database {
  private opening: Promise<IDBDatabase> | undefined;

  constructor(
    readonly name = DB_NAME,
    private readonly upgrades = versions,
  ) {}

  private open(): Promise<IDBDatabase> {
    return (this.opening ??= new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open(this.name, this.upgrades.length);
      // If an upgrade throws, the browser rolls it back and the old data stays as it was.
      request.onupgradeneeded = (event) => {
        for (const upgrade of this.upgrades.slice(event.oldVersion)) upgrade(request.result, request.transaction!);
      };
      request.onsuccess = () => {
        // Let a newer copy of the app, open in another tab, upgrade.
        request.result.onversionchange = () => this.close();
        resolve(request.result);
      };
      request.onerror = () => reject(request.error);
    }).catch((error: unknown) => {
      this.opening = undefined;
      throw error;
    }));
  }

  private async read<T>(table: Table, work: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
    const db = await this.open();
    return done(work(db.transaction(table).objectStore(table)));
  }

  all(table: Table): Promise<Row[]> {
    return this.read(table, (s) => s.getAll() as IDBRequest<Row[]>);
  }
  get(table: Table, key: string): Promise<Row | undefined> {
    return this.read(table, (s) => s.get(key) as IDBRequest<Row | undefined>);
  }
  count(table: Table): Promise<number> {
    return this.read(table, (s) => s.count());
  }

  /** All the writes happen, or none of them. */
  async write(writes: readonly Write[]): Promise<void> {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([...new Set(writes.map((w) => w.table))], 'readwrite');
      transaction.oncomplete = () => resolve();
      transaction.onabort = () => reject(transaction.error ?? new Error('The change was not saved.'));
      try {
        for (const w of writes) {
          const store = transaction.objectStore(w.table);
          if (w.clear) store.clear();
          for (const row of w.put ?? []) store.put(row);
          for (const key of w.remove ?? []) store.delete(key);
        }
      } catch (error) {
        transaction.abort();
        reject(error);
      }
    });
  }

  close(): void {
    void this.opening?.then((db) => db.close());
    this.opening = undefined;
  }

  async delete(): Promise<void> {
    this.close();
    await done(indexedDB.deleteDatabase(this.name));
  }
}
