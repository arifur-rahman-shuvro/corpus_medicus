/** Zoom and pan over a picture, in the picture's own units. */
export interface View {
  zoom: number;
  cx: number;
  cy: number;
}
export interface Size {
  width: number;
  height: number;
}
export const maxZoom = 8;

const between = (v: number, low: number, high: number) => Math.min(Math.max(v, low), high);

/** Keeps the zoom in range and the visible window inside the picture. */
export function clampView(view: View, size: Size): View {
  const zoom = between(view.zoom, 1, maxZoom);
  const halfW = size.width / zoom / 2;
  const halfH = size.height / zoom / 2;
  return { zoom, cx: between(view.cx, halfW, size.width - halfW), cy: between(view.cy, halfH, size.height - halfH) };
}

export const fit = (size: Size): View => ({ zoom: 1, cx: size.width / 2, cy: size.height / 2 });

/** `at` is a point in the window as fractions of its width and height; it stays still while zooming. */
export function zoomBy(view: View, size: Size, factor: number, at: [number, number] = [0.5, 0.5]): View {
  const zoom = between(view.zoom * factor, 1, maxZoom);
  const shift = (length: number, f: number) => (f - 0.5) * (length / view.zoom - length / zoom);
  return clampView({ zoom, cx: view.cx + shift(size.width, at[0]), cy: view.cy + shift(size.height, at[1]) }, size);
}

/** Moves the window by a fraction of what is currently visible. */
export const panBy = (view: View, size: Size, dx: number, dy: number): View =>
  clampView({ ...view, cx: view.cx + (dx * size.width) / view.zoom, cy: view.cy + (dy * size.height) / view.zoom }, size);

export const viewBox = (view: View, size: Size): string => {
  const w = size.width / view.zoom;
  const h = size.height / view.zoom;
  return [view.cx - w / 2, view.cy - h / 2, w, h].map((n) => Math.round(n * 100) / 100).join(' ');
};
