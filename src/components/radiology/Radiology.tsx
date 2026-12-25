import { useEffect, useRef, useState } from 'react';
import { clampView, fit, maxZoom, viewBox, zoomBy, type View } from '../../engines/viewport';
import { windowTable } from '../../engines/window';
import PanButtons from '../visual/PanButtons';
import { usePanZoom } from '../visual/usePanZoom';

export interface Study {
  title: string;
  description: string;
  width: number;
  height: number;
  /** Picture addresses, in order. */
  slices: string[];
  presets: { name: string; window: number; level: number }[];
  findings: { id: string; label: string; description: string; slice: number; cx: number; cy: number; r: number }[];
}
interface Grey {
  window: number;
  level: number;
  invert: boolean;
}
const full: Grey = { window: 255, level: 128, invert: false };

/** One picture, windowed and zoomed on a canvas. */
function Sheet({ src, study, grey, view }: { src: string; study: Study; grey: Grey; view: View }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [loaded, setLoaded] = useState<{ src: string; pixels: ImageData }>();
  const [failed, setFailed] = useState<string>();
  const { width, height } = study;

  useEffect(() => {
    let wanted = true;
    const picture = new Image();
    picture.onload = () => {
      const context = Object.assign(document.createElement('canvas'), { width, height }).getContext('2d', { willReadFrequently: true })!;
      context.drawImage(picture, 0, 0, width, height);
      if (wanted) setLoaded({ src, pixels: context.getImageData(0, 0, width, height) });
    };
    picture.onerror = () => wanted && setFailed(src);
    picture.src = src;
    return () => void (wanted = false);
  }, [src]);

  useEffect(() => {
    if (loaded?.src !== src) return;
    const table = windowTable(grey.window, grey.level, grey.invert);
    const out = new ImageData(new Uint8ClampedArray(loaded.pixels.data), width, height);
    for (let i = 0; i < out.data.length; i += 4) {
      const value = table[out.data[i]!]!;
      out.data[i] = out.data[i + 1] = out.data[i + 2] = value;
    }
    const buffer = Object.assign(document.createElement('canvas'), { width, height });
    buffer.getContext('2d')!.putImageData(out, 0, 0);
    const [x, y, w, h] = viewBox(view, study).split(' ').map(Number) as [number, number, number, number];
    const context = canvas.current!.getContext('2d')!;
    context.imageSmoothingEnabled = false;
    context.drawImage(buffer, x, y, w, h, 0, 0, width, height);
    canvas.current!.dataset['shown'] = src;
  }, [loaded, src, grey, view]);

  return (
    <>
      <canvas ref={canvas} width={width} height={height} aria-hidden="true" />
      {failed === src && <p className="notice warning" role="status">This picture could not be loaded. Check your connection, or download this page for offline use.</p>}
    </>
  );
}

export default function Radiology({ study }: { study: Study }) {
  const [at, setAt] = useState(1);
  const [other, setOther] = useState<number>();
  const [grey, setGrey] = useState(full);
  const [view, setView] = useState(() => fit(study));
  const [marked, setMarked] = useState(false);
  const [selected, setSelected] = useState<string>();
  const total = study.slices.length;
  const step = (factor: number) => setView((v) => clampView(zoomBy(v, study, factor), study));
  const { handlers } = usePanZoom(study, setView, step);
  const chosen = study.findings.find((f) => f.id === selected);

  const choose = (id: string) => {
    setSelected(id);
    setMarked(true);
    setAt(study.findings.find((f) => f.id === id)!.slice);
  };

  const pane = (slice: number, set: (n: number) => void, name: string) => (
    <div className="pane">
      <div
        className={view.zoom > 1 ? 'frame zoomed' : 'frame'}
        role="application"
        tabIndex={0}
        aria-roledescription="zoomable picture"
        aria-label={`${name}: ${study.title}, slice ${slice} of ${total}. Plus and minus zoom, arrow keys move, 0 resets.`}
        {...handlers}
      >
        <Sheet src={study.slices[slice - 1]!} study={study} grey={grey} view={view} />
        <svg viewBox={viewBox(view, study)} aria-hidden="true">
          {marked && study.findings.filter((f) => f.slice === slice).map((f) => (
            <circle key={f.id} className={f.id === selected ? 'selected' : undefined} cx={f.cx} cy={f.cy} r={f.r} vectorEffect="non-scaling-stroke" />
          ))}
        </svg>
      </div>
      {total > 1 && (
        <>
          <label className="stack">
            <span>{name}: slice {slice} of {total}</span>
            <input type="range" min={1} max={total} value={slice} onChange={(e) => set(Number(e.target.value))} />
          </label>
          <div className="row">
            <button type="button" aria-label={`${name}: previous slice`} disabled={slice === 1} onClick={() => set(slice - 1)}>Previous</button>
            <button type="button" aria-label={`${name}: next slice`} disabled={slice === total} onClick={() => set(slice + 1)}>Next</button>
          </div>
        </>
      )}
    </div>
  );

  return (
    <figure className="radiology">
      <figcaption>{study.title}</figcaption>
      <p className="muted">For learning to look, not for diagnosis.</p>
      <div className="row">
        <button type="button" onClick={() => step(1.5)} disabled={view.zoom >= maxZoom}>Zoom in</button>
        <button type="button" onClick={() => step(1 / 1.5)} disabled={view.zoom <= 1}>Zoom out</button>
        <button type="button" onClick={() => { setView(fit(study)); setGrey(full); }}>Reset</button>
        <button type="button" aria-pressed={grey.invert} onClick={() => setGrey({ ...grey, invert: !grey.invert })}>Invert</button>
        {total > 1 && <button type="button" aria-pressed={other !== undefined} onClick={() => setOther(other === undefined ? Math.min(at + 1, total) : undefined)}>Compare slices</button>}
      </div>
      {view.zoom > 1 && <PanButtons size={study} setView={setView} />}
      <div className={other === undefined ? 'panes' : 'panes two'}>
        {pane(at, setAt, other === undefined ? 'Picture' : 'First picture')}
        {other !== undefined && pane(other, setOther, 'Second picture')}
      </div>

      <h2>Brightness and contrast</h2>
      {study.presets.length > 0 && (
        <div className="row" role="group" aria-label="Presets">
          {study.presets.map((p) => (
            <button key={p.name} type="button" aria-pressed={p.window === grey.window && p.level === grey.level} onClick={() => setGrey({ ...grey, window: p.window, level: p.level })}>{p.name}</button>
          ))}
        </div>
      )}
      <label className="stack">
        <span>Window width: {grey.window}</span>
        <input type="range" min={1} max={512} value={grey.window} onChange={(e) => setGrey({ ...grey, window: Number(e.target.value) })} />
      </label>
      <label className="stack">
        <span>Window level: {grey.level}</span>
        <input type="range" min={0} max={255} value={grey.level} onChange={(e) => setGrey({ ...grey, level: Number(e.target.value) })} />
      </label>

      {study.findings.length > 0 && (
        <>
          <h2>Findings</h2>
          <p className="muted">Look for yourself first.</p>
          <button type="button" aria-pressed={marked} onClick={() => { setMarked(!marked); setSelected(undefined); }}>Show findings</button>
          {marked && (
            <ul className="chips">
              {study.findings.map((f) => (
                <li key={f.id}><button type="button" aria-pressed={f.id === selected} onClick={() => choose(f.id)}>{f.label}</button></li>
              ))}
            </ul>
          )}
          <p className="detail" aria-live="polite">
            {marked && chosen ? <><strong>{chosen.label}</strong> (slice {chosen.slice}). {chosen.description}</> : ''}
          </p>
        </>
      )}
      <details>
        <summary>Text description</summary>
        <p>{study.description}</p>
        {study.findings.length > 0 && <ul>{study.findings.map((f) => <li key={f.id}>{f.label}, slice {f.slice}: {f.description}</li>)}</ul>}
      </details>
    </figure>
  );
}
