import { useCallback, useEffect, useRef, useState } from 'react';
import * as store from '../../core/store/records';
import { useStore } from '../study/useStore';
import Diagram, { type DiagramModel, type Focus } from '../visual/Diagram';

export interface StudioStep extends Focus {
  title: string;
  text: string;
}

const PACE = 5000;

/** The learner's own note on one part, kept on the device. */
function PartNote({ targetId, label }: { targetId: string; label: string }) {
  const load = useCallback(
    async () => ({ note: (await store.all<store.Note>('notes')).find((n) => n.targetId === targetId) }),
    [targetId],
  );
  const { data, error, change } = useStore(load);
  const [draft, setDraft] = useState<string>();
  const [saved, setSaved] = useState(false);
  if (error) return <p className="notice warning" role="alert">Your browser did not let the app save: {error}</p>;
  if (!data) return null;
  return (
    <div>
      <label className="stack">
        <span>My note on {label}</span>
        <textarea rows={3} value={draft ?? data.note?.text ?? ''} onChange={(e) => { setDraft(e.target.value); setSaved(false); }} />
      </label>
      <div className="row">
        <button type="button" disabled={draft === undefined} onClick={() => change(async () => {
          await store.saveNote(targetId, draft!, data.note?.id);
          await store.keepStorage();
          setDraft(undefined);
          setSaved(true);
        })}>Save note</button>
        <span aria-live="polite">{saved ? 'Saved on this device.' : ''}</span>
      </div>
    </div>
  );
}

export default function Studio({ id, plate, steps }: { id: string; plate: DiagramModel; steps: StudioStep[] }) {
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [part, setPart] = useState<string>();
  const [canFill, setCanFill] = useState(false);
  const [filled, setFilled] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const step = steps[at]!;
  const last = steps.length - 1;
  const chosen = plate.layers.flatMap((l) => l.parts).find((p) => p.id === part);

  useEffect(() => {
    if (!playing) return;
    if (at === last) return setPlaying(false);
    const timer = setTimeout(() => setAt(at + 1), PACE);
    return () => clearTimeout(timer);
  }, [playing, at]);
  useEffect(() => {
    // iPhones cannot fill the screen with part of a page, so the button is offered only where it works.
    setCanFill(document.fullscreenEnabled);
    const changed = () => setFilled(document.fullscreenElement === box.current);
    document.addEventListener('fullscreenchange', changed);
    return () => document.removeEventListener('fullscreenchange', changed);
  }, []);

  const go = (to: number) => {
    setPlaying(false);
    setAt(to);
  };
  const play = () => {
    if (!playing && at === last) setAt(0);
    setPlaying(!playing);
  };
  const fill = () => void (filled ? document.exitFullscreen() : box.current!.requestFullscreen()).catch(() => {});

  return (
    <div ref={box} className="studio">
      {canFill && (
        <div className="row">
          <button type="button" aria-pressed={filled} onClick={fill}>Full screen</button>
        </div>
      )}
      <div className="studio-work">
        <section className="steps" aria-label="Guided steps">
          <div aria-live="polite">
            <p className="muted">Step {at + 1} of {steps.length}</p>
            <p><strong>{step.title}.</strong> {step.text}</p>
          </div>
          <div className="row">
            <button type="button" onClick={() => go(at - 1)} disabled={at === 0}>Previous</button>
            <button type="button" onClick={() => go(at + 1)} disabled={at === last}>Next</button>
            <button type="button" aria-pressed={playing} onClick={play}>Play</button>
          </div>
          <details>
            <summary>All steps</summary>
            <ol>
              {steps.map((s, i) => (
                <li key={i}>
                  <button type="button" className="linkish" aria-current={i === at ? 'step' : undefined} onClick={() => go(i)}>{s.title}</button>: {s.text}
                </li>
              ))}
            </ol>
          </details>
        </section>
        <div>
          <Diagram model={plate} focus={step} onSelect={setPart} />
          {chosen && <PartNote key={chosen.id} targetId={`${id}#${chosen.id}`} label={chosen.label} />}
        </div>
      </div>
    </div>
  );
}
