import { useCallback, useState, type ReactNode } from 'react';
import type { Question as Model } from '../../core/content/questions';
import * as store from '../../core/store/records';
import { parseBackup } from '../../engines/backup';
import { withBase } from '../../core/urls';
import Question from '../assessment/Question';
import { useStore } from './useStore';

interface Props {
  questions: Model[];
  /** Page address for each target that has one. */
  pages: Record<string, string>;
  titles: Record<string, string>;
  concepts: Record<string, string>;
  image: { src: string; alt: string };
}

const date = (time: number) => new Date(time).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const pictured = ['image-identification', 'anatomy-labelling'];

function download(name: string, text: string) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

async function saveBackup() {
  const backup = await store.exportBackup();
  download(`corpus-medica-backup-${backup.created.slice(0, 10)}.json`, JSON.stringify(backup));
}

function Part({ title, count, children }: { title: string; count: number; children: ReactNode }) {
  return (
    <>
      <h2>{title}</h2>
      {count === 0 ? <p className="muted">Nothing yet.</p> : children}
    </>
  );
}

export default function Dashboard({ questions, pages, titles, concepts, image }: Props) {
  const load = useCallback(async () => ({
    due: await store.dueCards(),
    cards: await store.all<store.Card>('cards'),
    mastery: await store.masteryByConcept(),
    attempts: await store.db().count('attempts'),
    bookmarks: await store.all<store.Bookmark>('bookmarks'),
    notes: await store.all<store.Note>('notes'),
    highlights: await store.all<store.Highlight>('highlights'),
    progress: await store.all<store.Progress>('progress'),
    history: (await store.all<store.Visit>('history')).sort((a, b) => b.updated - a.updated).slice(0, 10),
    journal: (await store.all<store.JournalEntry>('journal')).sort((a, b) => b.date.localeCompare(a.date)),
    retention: await store.retention(),
    backupDue: await store.backupDue(),
    usage: await navigator.storage?.estimate?.(),
  }), []);
  const { data, error, change } = useStore(load);
  const [entry, setEntry] = useState('');
  const [reviewing, setReviewing] = useState<string[]>([]);
  const [chosen, setChosen] = useState<{ text: string; summary: string }>();
  const [message, setMessage] = useState('');
  const [confirm, setConfirm] = useState('');

  if (!data) return error ? <p role="alert" className="notice warning">Your browser did not let the app read your data: {error}</p> : <p>Loading…</p>;

  const name = (id: string, title?: string) => title ?? titles[id] ?? questions.find((q) => q.id === id)?.stem ?? id;
  const link = (id: string, title?: string) => (pages[id] ? <a href={withBase(pages[id])}>{name(id, title)}</a> : <span>{name(id, title)}</span>);
  // The due list is fixed when a session starts, so answered cards stay on screen with their feedback.
  const session = reviewing.map((id) => questions.find((q) => q.id === id)).filter((q): q is Model => q !== undefined);

  const pick = async (file: File | undefined) => {
    setChosen(undefined);
    if (!file) return;
    try {
      const text = await file.text();
      const { counts, created } = parseBackup(text);
      const parts = Object.entries(counts).filter(([, n]) => n > 0).map(([k, n]) => `${k} ${n}`);
      setChosen({ text, summary: `Backup from ${created.slice(0, 10)}: ${parts.join(', ') || 'empty'}.` });
      setMessage('');
    } catch (e) {
      setMessage((e as Error).message);
    }
  };
  const restore = (mode: 'merge' | 'replace') =>
    change(async () => {
      if (mode === 'replace') await saveBackup();
      await store.importBackup(chosen!.text, mode);
      setChosen(undefined);
      setMessage(mode === 'merge' ? 'Backup merged.' : 'Data replaced. A copy of the old data was downloaded first.');
    });

  return (
    <div className="mine">
      {error && <p role="alert" className="notice warning">{error}</p>}
      {data.backupDue && <p className="notice">You have had unsaved changes for over 30 days. Save a backup below.</p>}

      <h2>Revision</h2>
      <p>Due now: {data.due.length}. Cards: {data.cards.length}. Answers recorded: {data.attempts}.</p>
      {data.due.length > 0 && session.length === 0 && (
        <button type="button" className="primary" onClick={() => setReviewing(data.due.map((c) => c.cardId))}>Start revision</button>
      )}
      {session.length > 0 && (
        <>
          {session.map((q) => (
            <Question key={q.id} question={q} mode="review" image={pictured.includes(q.format) ? image : undefined} onSaved={() => change(async () => {})} />
          ))}
          <button type="button" onClick={() => setReviewing([])}>Finish revision</button>
        </>
      )}
      {data.cards.length > 0 && data.due.length === 0 && (
        <p className="muted">Next card due {date(Math.min(...data.cards.map(store.dueAt)))}.</p>
      )}

      <Part title="Mastery" count={Object.keys(data.mastery).length}>
        <ul>
          {Object.entries(data.mastery).map(([id, m]) => (
            <li key={id}><strong>{concepts[id] ?? id}: {m.state}</strong> ({m.reason})</li>
          ))}
        </ul>
      </Part>

      <Part title="Progress" count={data.progress.length}>
        <ul>{data.progress.map((p) => <li key={p.targetId}>{link(p.targetId, p.title)}: {p.state}</li>)}</ul>
      </Part>
      <Part title="Bookmarks" count={data.bookmarks.length}>
        <ul>{data.bookmarks.map((b) => <li key={b.targetId}>{link(b.targetId, b.title)}</li>)}</ul>
      </Part>
      <Part title="Notes and highlights" count={data.notes.length + data.highlights.length}>
        <ul>
          {data.notes.map((n) => <li key={n.id}>{link(n.targetId)}: {n.text}</li>)}
          {data.highlights.map((h) => <li key={h.id}>{link(h.targetId)}: “{h.quote}”</li>)}
        </ul>
      </Part>
      <Part title="Recently opened" count={data.history.length}>
        <ul>{data.history.map((v) => <li key={v.id}>{link(v.targetId, v.title)} <span className="muted">{date(v.updated)}</span></li>)}</ul>
      </Part>

      <h2>Journal</h2>
      <label className="stack">
        <span>What did you study today?</span>
        <textarea rows={2} value={entry} onChange={(e) => setEntry(e.target.value)} />
      </label>
      <button type="button" disabled={!entry.trim()} onClick={() => change(async () => {
        await store.addJournal(new Date().toLocaleDateString('en-CA'), entry);
        setEntry('');
      })}>Add entry</button>
      <ul>
        {data.journal.map((j) => (
          <li key={j.id}>
            <span className="muted">{j.date}</span> <span>{j.text}</span>{' '}
            <button type="button" aria-label={`Delete journal entry: ${j.text}`} onClick={() => change(() => store.remove('journal', j.id))}>Delete</button>
          </li>
        ))}
      </ul>

      <h2>Revision settings</h2>
      <label className="stack">
        <span>How much you want to remember (higher means more frequent reviews)</span>
        <select value={String(data.retention)} onChange={(e) => change(() => store.setSetting('retention', e.target.value))}>
          {['0.8', '0.85', '0.9', '0.95'].map((v) => <option key={v} value={v}>{Math.round(Number(v) * 100)}%</option>)}
        </select>
      </label>

      <h2>Backup and storage</h2>
      <p className="muted">A backup is a file on your phone. It is not encrypted, so anyone with the file can read it. The browser can delete saved data, so keep a backup.</p>
      {data.usage?.usage !== undefined && <p>This site uses about {Math.max(1, Math.round(data.usage.usage / 1024))} KB on this device.</p>}
      <button type="button" className="primary" onClick={() => change(saveBackup)}>Save a backup</button>
      <label className="stack">
        <span>Restore from a backup file</span>
        <input type="file" accept=".json,application/json" onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ''; }} />
      </label>
      <p role="status">{message}</p>
      {chosen && (
        <div className="notice">
          <p>{chosen.summary}</p>
          <div className="row">
            <button type="button" className="primary" onClick={() => restore('merge')}>Merge with my data</button>
            <button type="button" onClick={() => restore('replace')}>Replace my data</button>
            <button type="button" onClick={() => setChosen(undefined)}>Cancel</button>
          </div>
        </div>
      )}

      <h2>Delete my data</h2>
      <p>This removes notes, progress, answers and revision cards from this device. Save a backup first if you may want them.</p>
      <label className="stack">
        <span>Type DELETE to confirm</span>
        <input type="text" autoComplete="off" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
      </label>
      <button type="button" disabled={confirm !== 'DELETE'} onClick={() => change(async () => {
        await store.deleteAll();
        setConfirm('');
        setReviewing([]);
        setMessage('All data deleted.');
      })}>Delete everything</button>
    </div>
  );
}
