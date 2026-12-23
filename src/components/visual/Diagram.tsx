import { useId, useState } from 'react';

export type Shape =
  | { type: 'circle'; cx: number; cy: number; r: number }
  | { type: 'rect'; x: number; y: number; width: number; height: number }
  | { type: 'path'; d: string };

export interface DiagramModel {
  title: string;
  description: string;
  width: number;
  height: number;
  layers: { id: string; name: string; parts: { id: string; label: string; description: string; at: [number, number]; shape: Shape }[] }[];
}

const draw = (shape: Shape) =>
  shape.type === 'circle' ? (
    <circle cx={shape.cx} cy={shape.cy} r={shape.r} />
  ) : shape.type === 'rect' ? (
    <rect x={shape.x} y={shape.y} width={shape.width} height={shape.height} />
  ) : (
    <path d={shape.d} />
  );

const zooms = [1, 1.5, 2, 3];

export default function Diagram({ model }: { model: DiagramModel }) {
  const id = useId();
  const [hidden, setHidden] = useState<string[]>([]);
  const [selected, setSelected] = useState<string>();
  const [zoom, setZoom] = useState(0);
  const [recall, setRecall] = useState(false);

  const shown = model.layers.filter((l) => !hidden.includes(l.id));
  const parts = shown.flatMap((l) => l.parts);
  const part = parts.find((p) => p.id === selected);
  const factor = zooms[zoom]!;
  const [cx, cy] = part && factor > 1 ? part.at : [model.width / 2, model.height / 2];
  const w = model.width / factor;
  const h = model.height / factor;
  const clamp = (v: number, max: number) => Math.min(Math.max(v, 0), max);
  const viewBox = `${clamp(cx - w / 2, model.width - w)} ${clamp(cy - h / 2, model.height - h)} ${w} ${h}`;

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
        <button type="button" onClick={() => setZoom((z) => z + 1)} disabled={zoom === zooms.length - 1}>Zoom in</button>
        <button type="button" onClick={() => setZoom((z) => z - 1)} disabled={zoom === 0}>Zoom out</button>
        <button type="button" aria-pressed={recall} onClick={() => setRecall((r) => !r)}>Recall mode</button>
      </div>
      {/* The buttons below are the accessible way in; shapes add a pointer shortcut. */}
      <svg viewBox={viewBox} role="img" aria-labelledby={`${id}-t ${id}-d`}>
        <title id={`${id}-t`}>{model.title}</title>
        <desc id={`${id}-d`}>{model.description}</desc>
        {parts.map((p) => (
          <g key={p.id} className={p.id === selected ? 'part selected' : 'part'} onClick={() => setSelected(p.id)}>
            {draw(p.shape)}
          </g>
        ))}
        {parts.map((p, i) => (
          <text key={p.id} x={p.at[0]} y={p.at[1]} aria-hidden="true">{i + 1}</text>
        ))}
      </svg>
      <ol className="chips">
        {parts.map((p, i) => (
          <li key={p.id}>
            <button type="button" aria-pressed={p.id === selected} onClick={() => setSelected(p.id)}>
              {recall && p.id !== selected ? `Part ${i + 1}: show name` : p.label}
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
