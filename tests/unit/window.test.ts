import { describe, expect, it } from 'vitest';
import { windowTable } from '../../src/engines/window';

describe('grey windowing', () => {
  it('leaves the picture unchanged at the full window', () => {
    const t = windowTable(255, 128);
    expect([t[0], t[100], t[255]]).toEqual([0, 100, 255]);
  });
  it('cuts off below and above a narrow window', () => {
    const t = windowTable(40, 100);
    expect([t[79], t[80], t[100], t[120], t[200]]).toEqual([0, 3, 131, 255, 255]);
  });
  it('inverts', () => expect([windowTable(255, 128, true)[0], windowTable(255, 128, true)[255]]).toEqual([255, 0]));
});
