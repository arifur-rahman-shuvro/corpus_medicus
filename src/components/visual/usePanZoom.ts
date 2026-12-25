import { useRef, type Dispatch, type KeyboardEvent, type PointerEvent, type SetStateAction } from 'react';
import { fit, panBy, zoomBy, type Size, type View } from '../../engines/viewport';

/** Drag, pinch and keys for a zoomable picture. `dragged` tells a tap from the end of a drag. */
export function usePanZoom(size: Size, setView: Dispatch<SetStateAction<View>>, zoomStep: (factor: number) => void) {
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const dragged = useRef(false);

  const down = (e: PointerEvent) => {
    if (!pointers.current.size) dragged.current = false;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
  };
  const move = (e: PointerEvent<Element>) => {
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
      if (before > 0) setView((v) => zoomBy(v, size, after / before, middle));
    } else {
      setView((v) => panBy(v, size, (from.x - to.x) / box.width, (from.y - to.y) / box.height));
    }
  };
  const up = (e: PointerEvent) => pointers.current.delete(e.pointerId);

  const onKeyDown = (e: KeyboardEvent) => {
    const pans: Record<string, [number, number]> = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, -0.2], ArrowDown: [0, 0.2] };
    const by = pans[e.key];
    if (by) setView((v) => panBy(v, size, ...by));
    else if (e.key === '+' || e.key === '=') zoomStep(1.5);
    else if (e.key === '-') zoomStep(1 / 1.5);
    else if (e.key === '0') setView(fit(size));
    else return;
    e.preventDefault();
  };

  return { dragged, handlers: { onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: up, onKeyDown } };
}
