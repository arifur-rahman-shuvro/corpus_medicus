import type { Dispatch, SetStateAction } from 'react';
import { panBy, type Size, type View } from '../../engines/viewport';

/** Moving a zoomed picture without dragging (WCAG 2.5.7). */
export default function PanButtons({ size, setView }: { size: Size; setView: Dispatch<SetStateAction<View>> }) {
  const moves = [['left', -0.25, 0], ['right', 0.25, 0], ['up', 0, -0.25], ['down', 0, 0.25]] as const;
  return (
    <div className="row" role="group" aria-label="Move picture">
      {moves.map(([name, dx, dy]) => (
        <button key={name} type="button" aria-label={`Move ${name}`} onClick={() => setView((v) => panBy(v, size, dx, dy))}>
          {name[0]!.toUpperCase() + name.slice(1)}
        </button>
      ))}
    </div>
  );
}
