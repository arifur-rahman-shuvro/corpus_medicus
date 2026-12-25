/** A made-up test object, drawn by scripts/make-demo-phantom.mjs. Not a patient. */
export const demoSeries = {
  title: 'Demo series: a test object',
  description: 'Five slices through a made-up round test object holding a bright rod and a dark hollow tube, with a faint disc on the middle three slices and a tiny bright bead on the middle one.',
  width: 256,
  height: 256,
  slices: [1, 2, 3, 4, 5].map((n) => `images/demo-phantom-${n}.png`),
  presets: [
    { name: 'Everything', window: 255, level: 128 },
    { name: 'Faint detail', window: 40, level: 96 },
    { name: 'Bright detail', window: 60, level: 225 },
  ],
  findings: [
    { id: 'bead', label: 'Small bead', description: 'A tiny bright dot near the top, only on this slice.', slice: 3, cx: 132, cy: 84, r: 9 },
    { id: 'disc', label: 'Faint disc', description: 'Only slightly brighter than its surroundings; a narrow window brings it out.', slice: 3, cx: 162, cy: 148, r: 22 },
  ],
};
