import { useId } from 'react';
import { format, scale, ticks } from '../../engines/chart';
import type { Point } from '../../engines/simulation';

interface Props {
  title: string;
  xLabel: string;
  yLabel: string;
  series: Point[];
  /** Fixed y range keeps the axis still while values change. */
  yRange?: [number, number];
}

export default function LineChart({ title, xLabel, yLabel, series, yRange }: Props) {
  const id = useId();
  const xs = series.map((p) => p.x);
  const ys = series.map((p) => p.y);
  const xd: [number, number] = [Math.min(...xs), Math.max(...xs)];
  const yd: [number, number] = yRange ?? [Math.min(0, ...ys), Math.max(...ys)];
  const x = scale(xd, [44, 310]);
  const y = scale(yd, [170, 10]);
  const step = Math.max(1, Math.floor(series.length / 8));
  const rows = series.filter((_, i) => i % step === 0 || i === series.length - 1);

  return (
    <figure className="chart">
      <figcaption>{title}</figcaption>
      <p className="axis">{yLabel}</p>
      <svg viewBox="0 0 320 190" role="img" aria-labelledby={`${id}-t`}>
        <title id={`${id}-t`}>{`${title}: ${yLabel} against ${xLabel}. Values are in the table below.`}</title>
        {ticks(...yd).map((v) => (
          <g key={v}>
            <line className="grid" x1="44" x2="310" y1={y(v)} y2={y(v)} />
            <text x="38" y={y(v) + 3} textAnchor="end">{format(v)}</text>
          </g>
        ))}
        {ticks(...xd).map((v) => (
          <text key={v} x={x(v)} y="185" textAnchor="middle">{format(v)}</text>
        ))}
        <polyline className="line" points={series.map((p) => `${x(p.x)},${y(p.y)}`).join(' ')} />
      </svg>
      <p className="axis end">{xLabel}</p>
      <details>
        <summary>Table of values</summary>
        <table>
          <thead><tr><th scope="col">{xLabel}</th><th scope="col">{yLabel}</th></tr></thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.x}><td>{format(p.x)}</td><td>{format(p.y)}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
