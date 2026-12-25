import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { clampView, fit, maxZoom, panBy, viewBox, zoomBy } from '../../engines/viewport';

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
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const dragged = useRef(false);
  const [recall, setRecall] = useState(false);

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
  // Zooming with the buttons goes towards the chosen part.
  const step = (factor: number) =>
    setView((v) => {
      const next = zoomBy(v, model, factor);
      return part && factor > 1 ? clampView({ ...next, cx: part.at[0], cy: part.at[1] }, model) : next;
    });

  const down = (e: PointerEvent) => {
    if (!pointers.current.size) dragged.current = false;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
  };
  const move = (e: PointerEvent<SVGSVGElement>) => {
    const from = pointers.current.get(e.pointerId);
    if (!from) return;
    const to = { x: e.clientX, y: e.clientY };
    const other = [...pointers.current].find(([key]) => key !== e.pointerId)?.[1];
    // Small wobbles are still a tap.
    if (!other && !dragged.current && Math.hypot(to.x - from.x, to.y - from.y) < 6) return;
    if (!dragged.current) e.currentTarget.setPointerCapture(e.pointerId);
    dragged.current = true;
    pointers.current.set(e.pointerId, to);
    const box = e.currentTarget.getBoundingClientRect();
    if (other) {
      const before = Math.hypot(from.x - other.x, from.y - other.y);
      const after = Math.hypot(to.x - other.x, to.y - other.y);
      const middle: [number, number] = [((to.x + other.x) / 2 - box.left) / box.width, ((to.y + other.y) / 2 - box.top) / box.height];
      if (before > 0) setView((v) => zoomBy(v, model, after / before, middle));
    } else {
      setView((v) => panBy(v, model, (from.x - to.x) / box.width, (from.y - to.y) / box.height));
    }
  };
  const up = (e: PointerEvent) => pointers.current.delete(e.pointerId);

  const keys = (e: KeyboardEvent) => {
    const pans: Record<string, [number, number]> = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, -0.2], ArrowDown: [0, 0.2] };
    const by = pans[e.key];
    if (by) setView((v) => panBy(v, model, ...by));
    else if (e.key === '+' || e.key === '=') step(1.5);
    else if (e.key === '-') step(1 / 1.5);
    else if (e.key === '0') setView(fit(model));
    else return;
    e.preventDefault();
  };
  // Markers and outlines keep the same size on screen at any zoom.
  const scale = 1 / view.zoom;

  return (
    <figure className="diagram">
      <figcaption>{model.title}</figcaption>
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
      </div>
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
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            onKeyDown={keys}
          >
            <desc id={`${id}-d`}>{model.description}</desc>
            {model.image && <image href={model.image} width={model.width} height={model.height} />}
            {parts.map((p) => (
              <g key={p.id} className={`part${lit(p.id) ? ' lit' : ''}${p.id === selected ? ' selected' : ''}`} onClick={() => !dragged.current && setSelected(p.id)}>
                {draw(p.shape)}
              </g>
            ))}
            {parts.map((p, i) => (
              <text key={p.id} transform={`translate(${p.at[0]} ${p.at[1]}) scale(${scale})`} aria-hidden="true">{i + 1}</text>
            ))}
          </svg>
          <p className="muted">Pinch or use the buttons to zoom. Drag to move when zoomed.</p>
        </>
      )}
      <ol className="chips">
        {parts.map((p, i) => (
          <li key={p.id}>
            <button type="button" className={lit(p.id) ? 'lit' : undefined} aria-pressed={p.id === selected} onClick={() => setSelected(p.id)}>
              {recall && p.id !== selected ? `Part ${i + 1}: show name` : p.label}
              {lit(p.id) && <span className="unseen"> (in this step)</span>}
            </button>
          </li>
        ))}
      </ol>
      <p className="detail" aria-live="polite">
        {part ? <><strong>{part.label}.</strong> {part.description}</> : 'Choose a part to read about it.'}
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
