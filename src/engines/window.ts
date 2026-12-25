/**
 * Grey-level windowing for 8-bit pictures: values below the window are black, above it white.
 * This spreads out the greys the file has; it cannot recover detail lost when the file was saved.
 */
export function windowTable(width: number, level: number, invert = false): Uint8ClampedArray {
  // Offset so that width 255 at level 128 leaves every grey as it is.
  const low = level - (width + 1) / 2;
  return Uint8ClampedArray.from({ length: 256 }, (_, value) => {
    const grey = Math.min(Math.max(((value - low) / Math.max(width, 1)) * 255, 0), 255);
    return invert ? 255 - grey : grey;
  });
}
