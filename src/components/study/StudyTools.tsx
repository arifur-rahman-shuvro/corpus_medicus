import { useCallback, useEffect, useState } from 'react';
import * as store from '../../core/store/records';
import { useStore } from './useStore';

const colours = ['yellow', 'green', 'blue'];

/** Text of the lesson itself, without these tools. */
function lesson(): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>('.topic p:not(.study *, .toc *, .crumbs *, .question *), .topic li:not(.study *, .toc *)')];
}

/** Paint saved highlights where the browser can, without changing the page. Returns those not found. */
function paint(highlights: store.Highlight[]): Set<string> {
  const missing = new Set<string>();
  const ranges = new Map<string, Range[]>(colours.map((c) => [c, []]));
  for (const h of highlights) {
    let found = false;
    for (const el of lesson()) {
      const at = el.textContent?.indexOf(h.quote) ?? -1;
      if (at < 0) continue;
      // A quote can run across links, citations and bold text, so locate both ends separately.
      const range = new Range();
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let seen = 0;
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const next = seen + (node.textContent?.length ?? 0);
        if (!found && at < next) {
          range.setStart(node, at - seen);
          found = true;
        }
        if (at + h.quote.length <= next) {
          range.setEnd(node, at + h.quote.length - seen);
          break;
        }
        seen = next;
      }
      if (found) ranges.get(h.colour)?.push(range);
      break;
    }
    if (!found) missing.add(h.id);
  }
  if (typeof CSS !== 'undefined' && 'highlights' in CSS) {
    for (const [colour, list] of ranges) CSS.highlights.set(`cm-${colour}`, new Highlight(...list));
  }
  return missing;
}

export default function StudyTools({ targetId, title }: { targetId: string; title: string }) {
  const load = useCallback(async () => {
    const mine = <T extends { targetId: unknown }>(rows: T[]) => rows.filter((r) => r.targetId === targetId);
    return {
      bookmarked: mine(await store.all<store.Bookmark>('bookmarks')).length > 0,
      note: mine(await store.all<store.Note>('notes'))[0],
      highlights: mine(await store.all<store.Highlight>('highlights')),
      state: mine(await store.all<store.Progress>('progress'))[0]?.state ?? 'not started',
    };
  }, [targetId]);
  const { data, error, change } = useStore(load);
  const [draft, setDraft] = useState<string>();
  const [selected, setSelected] = useState<{ quote: string; before: string }>();
  const [missing, setMissing] = useState(new Set<string>());
  const [saved, setSaved] = useState(false);

  useEffect(() => void store.visit(targetId, title).catch(() => {}), [targetId, title]);
  useEffect(() => {
    if (data) setMissing(paint(data.highlights));
  }, [data]);
  useEffect(() => {
    // Tapping a button can clear a phone's selection, so remember the last one made in the lesson.
    const remember = () => {
      const selection = getSelection();
      const quote = selection?.toString().trim().slice(0, 500);
      const node = selection?.anchorNode;
      if (!quote || !node || !lesson().some((el) => el.contains(node))) return;
      setSelected({ quote, before: node.textContent?.slice(Math.max(0, selection.anchorOffset - 40), selection.anchorOffset) ?? '' });
    };
    document.addEventListener('selectionchange', remember);
    return () => document.removeEventListener('selectionchange', remember);
  }, []);

  if (error) return <p className="notice warning" role="alert">Your browser did not let the app save: {error}</p>;
  if (!data) return <p className="muted">Loading your notes…</p>;

  return (
    <section className="study" aria-label="Your study tools">
      <h2>Your notes</h2>
      <p className="muted">Saved only on this device.</p>
      <div className="row">
        <button type="button" aria-pressed={data.bookmarked} onClick={() => change(() => store.toggleBookmark(targetId, title))}>
          {data.bookmarked ? 'Bookmarked' : 'Bookmark'}
        </button>
      </div>
      <label className="stack">
        <span>Progress</span>
        <select value={data.state} onChange={(e) => change(() => store.setProgress(targetId, title, e.target.value))}>
          {['not started', 'in progress', 'done'].map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      <label className="stack">
        <span>Note</span>
        <textarea rows={3} value={draft ?? data.note?.text ?? ''} onChange={(e) => { setDraft(e.target.value); setSaved(false); }} />
      </label>
      <div className="row">
        <button type="button" className="primary" disabled={draft === undefined} onClick={() => change(async () => {
          await store.saveNote(targetId, draft!, data.note?.id);
          await store.keepStorage();
          setDraft(undefined);
          setSaved(true);
        })}>Save note</button>
        <span aria-live="polite">{saved ? 'Saved.' : ''}</span>
      </div>

      <h3>Highlights</h3>
      <p className="muted">Select some words in the lesson, then choose a colour.</p>
      {selected && <p>Selected: “{selected.quote}”</p>}
      <div className="row" role="group" aria-label="Highlight selected words">
        {colours.map((colour) => (
          <button key={colour} type="button" disabled={!selected} onClick={() => change(async () => {
            await store.addHighlight({ targetId, colour, ...selected! });
            setSelected(undefined);
          })}>Highlight {colour}</button>
        ))}
      </div>
      <ul>
        {data.highlights.map((h) => (
          <li key={h.id}>
            “{h.quote}” ({h.colour}{missing.has(h.id) ? ', moved: no longer found in the lesson' : ''}){' '}
            <button type="button" onClick={() => change(() => store.remove('highlights', h.id))} aria-label={`Remove highlight ${h.quote}`}>Remove</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
