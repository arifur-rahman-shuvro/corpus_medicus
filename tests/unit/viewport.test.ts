import { describe, expect, it } from 'vitest';
import { clampView, fit, maxZoom, panBy, viewBox, zoomBy } from '../../src/engines/viewport';

const size = { width: 400, height: 300 };

describe('viewport', () => {
  it('starts with the whole picture', () => expect(viewBox(fit(size), size)).toBe('0 0 400 300'));
  it('limits zoom and keeps the window inside the picture', () => {
    expect(clampView({ zoom: 99, cx: -50, cy: 999 }, size)).toEqual({ zoom: maxZoom, cx: 25, cy: 281.25 });
    expect(zoomBy(fit(size), size, 0.1)).toEqual(fit(size));
  });
  it('keeps the point under the fingers still', () => {
    const view = zoomBy(fit(size), size, 2, [0.25, 0.75]);
    expect(viewBox(view, size)).toBe('50 112.5 200 150');
  });
  it('pans by a fraction of what is visible', () => {
    const view = zoomBy(fit(size), size, 2);
    expect(panBy(view, size, 0.5, -0.5)).toEqual({ zoom: 2, cx: 300, cy: 75 });
    expect(panBy(fit(size), size, 1, 1)).toEqual(fit(size));
  });
});
