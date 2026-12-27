import { useEffect, useId, useState, type ReactNode } from 'react';
import { clampView, fit, maxZoom, viewBox, zoomBy } from '../../engines/viewport';
import PanButtons from './PanButtons';
import { usePanZoom } from './usePanZoom';

export type Shape =
  | { type: 'circle'; cx: number; cy: number; r: number }
  | { type: 'rect'; x: number; y: number; width: number; height: number }
  | { type: 'path'; d: string };

export interface DiagramModel {
  title: string;
  description: string;
  width: number;
  height: number;
  /** A picture under the parts, filling the whole width and height. */
  image?: string | undefined;
  layers: { id: string; name: string; parts: { id: string; label: string; description: string; at: [number, number]; shape: Shape }[] }[];
}

const draw = (shape: Shape) =>
  shape.type === 'circle' ? (
    <circle cx={shape.cx} cy={shape.cy} r={shape.r} vectorEffect="non-scaling-stroke" />
  ) : shape.type === 'rect' ? (
    <rect x={shape.x} y={shape.y} width={shape.width} height={shape.height} vectorEffect="non-scaling-stroke" />
  ) : (
    <path d={shape.d} vectorEffect="non-scaling-stroke" />
  );

export interface Alternate {
  shown: string[];
  hidden: string[];
  selected: string | undefined;
  select: (id: string) => void;
}

/** A moment in a guided sequence: parts to light up and, optionally, the only layers to show. */
export interface Focus {
  partIds: string[];
  layerIds?: string[] | undefined;
}

interface Props {
  model: DiagramModel;
  /** Replaces the picture, sharing its layers and selected part. */
  alternate?: ((state: Alternate) => ReactNode) | undefined;
  focus?: Focus | undefined;
  onSelect?: ((partId: string | undefined) => void) | undefined;
}

const hiddenFor = (model: DiagramModel, focus: Focus | undefined) =>
  focus?.layerIds ? model.layers.map((l) => l.id).filter((l) => !focus.layerIds!.includes(l)) : undefined;

export default function Diagram({ model, alternate, focus, onSelect }: Props) {
  const id = useId();
  const [hidden, setHidden] = useState<string[]>(() => hiddenFor(model, focus) ?? []);
  const [selected, setSelected] = useState<string>();
  const [view, setView] = useState(() => fit(model));
  const [recall, setRecall] = useState(false);
  /** The part to be found, while the learner is looking for it. */
  const [target, setTarget] = useState<string>();

  useEffect(() => {
    if (!focus) return;
    const next = hiddenFor(model, focus);
    if (next) setHidden(next);
    setSelected(undefined);
    setView(fit(model));
  }, [focus]);
  useEffect(() => onSelect?.(selected), [selected]);
  const lit = (partId: string) => focus?.partIds.includes(partId) ?? false;

  const shown = model.layers.filter((l) => !hidden.includes(l.id));
  const parts = shown.flatMap((l) => l.parts);
  const part = parts.find((p) => p.id === selected);
  const sought = parts.find((p) => p.id === target);
  // Another part each time, in the order shown.
  const seek = () => {
    const at = parts.findIndex((p) => p.id === target);
    const next = at < 0 ? parts[Math.floor(Math.random() * parts.length)] : parts[(at + 1) % parts.length];
    setSelected(undefined);
    setTarget(next?.id);
  };
  // Zooming with the buttons goes towards the chosen part.
  const step = (factor: number) =>
    setView((v) => {
      const next = zoomBy(v, model, factor);
      return part && factor > 1 ? clampView({ ...next, cx: part.at[0], cy: part.at[1] }, model) : next;
    });

  const { dragged, handlers } = usePanZoom(model, setView, step);
  // Markers and outlines keep the same size on screen at any zoom.
  const scale = 1 / view.zoom;
  // Numbers stay readable when a wide picture is shrunk to fit a phone.
  const lettering = scale * Math.max(1, model.width / 320);

  return (
    <figure className="diagram">
      <figcaption>{model.title}</figcaption>
      {/* The buttons below are the accessible way in; shapes add a pointer shortcut. */}
      {alternate ? (
        alternate({ shown: parts.map((p) => p.id), hidden: model.layers.filter((l) => hidden.includes(l.id)).flatMap((l) => l.parts.map((p) => p.id)), selected, select: setSelected })
      ) : (
        <>
          <svg
            viewBox={viewBox(view, model)}
            className={view.zoom > 1 ? 'zoomed' : undefined}
            role="application"
            tabIndex={0}
            aria-roledescription="zoomable picture"
            aria-label={`${model.title}. Plus and minus zoom, arrow keys move, 0 resets.`}
            aria-describedby={`${id}-d`}
            {...handlers}
          >
            <desc id={`${id}-d`}>{model.description}</desc>
            {model.image && <image href={model.image} width={model.width} height={model.height} />}
            {parts.map((p) => (
              <g key={p.id} className={`part${lit(p.id) ? ' lit' : ''}${p.id === selected ? ' selected' : ''}`} onClick={() => !dragged.current && setSelected(p.id)}>
                {draw(p.shape)}
              </g>
            ))}
            {parts.map((p, i) => (
              <text key={p.id} transform={`translate(${p.at[0]} ${p.at[1]}) scale(${lettering})`} aria-hidden="true">{i + 1}</text>
            ))}
          </svg>
          {view.zoom > 1 && <PanButtons size={model} setView={setView} />}
          <p className="muted">Pinch or use the buttons to zoom. When zoomed, drag or use the move buttons.</p>
        </>
      )}
      {sought && (
        <p className="notice find" role="status">
          <strong>Find: {sought.label}.</strong>{' '}
          {!part ? 'Choose it on the picture or from the numbered list.' : part.id === sought.id ? '✓ Found it.' : `✗ That is ${part.label}. Try again.`}
        </p>
      )}
      <div className="row" role="group" aria-label="Layers">
        {model.layers.map((l) => (
          <label key={l.id} className="check">
            <input
              type="checkbox"
              checked={!hidden.includes(l.id)}
              onChange={() => setHidden((v) => (v.includes(l.id) ? v.filter((x) => x !== l.id) : [...v, l.id]))}
            />
            {l.name}
          </label>
        ))}
      </div>
      <div className="row">
        {!alternate && (
          <>
            <button type="button" onClick={() => step(1.5)} disabled={view.zoom >= maxZoom}>Zoom in</button>
            <button type="button" onClick={() => step(1 / 1.5)} disabled={view.zoom <= 1}>Zoom out</button>
            <button type="button" onClick={() => setView(fit(model))} disabled={view.zoom <= 1}>Reset view</button>
          </>
        )}
        <button type="button" aria-pressed={recall} onClick={() => setRecall((r) => !r)}>Recall mode</button>
        <button type="button" aria-pressed={sought !== undefined} disabled={!parts.length} onClick={() => (sought ? setTarget(undefined) : seek())}>Find the part</button>
        {sought && part?.id === sought.id && parts.length > 1 && <button type="button" onClick={seek}>Next part</button>}
      </div>
      <ol className="chips">
        {parts.map((p, i) => (
          <li key={p.id}>
            <button type="button" className={lit(p.id) ? 'lit' : undefined} aria-pressed={p.id === selected} onClick={() => setSelected(p.id)}>
              {(recall || sought) && p.id !== selected ? `Part ${i + 1}${sought ? '' : ': show name'}` : p.label}
              {lit(p.id) && <span className="unseen"> (in this step)</span>}
            </button>
          </li>
        ))}
      </ol>
      <p className="detail" aria-live="polite">
        {part && !sought ? <><strong>{part.label}.</strong> {part.description}</> : sought ? '' : 'Choose a part to read about it.'}
      </p>
      <details>
        <summary>Text description</summary>
        <p>{model.description}</p>
        <ul>
          {model.layers.flatMap((l) => l.parts).map((p) => (
            <li key={p.id}>{p.label}: {p.description}</li>
          ))}
        </ul>
      </details>
    </figure>
  );
}
