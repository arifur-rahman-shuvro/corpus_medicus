/** Pictures and step lists for the action potential lesson. Facts are cited in the lesson text. */
import type { DiagramModel } from '../components/visual/Diagram';
import { points, trace } from './hodgkin-huxley';

export const weak = points(trace({ stimulus: 5 }));
export const strong = points(trace({ stimulus: 10 }));

const gate = (x: number, width = 60) => ({ type: 'rect' as const, x, y: 124, width, height: 112 });

export const membrane: DiagramModel = {
  title: 'The nerve cell membrane (schematic)',
  description: 'A membrane separating the outside of the cell, rich in sodium, from the negative inside, rich in potassium. Four proteins span it.',
  width: 600,
  height: 360,
  layers: [
    { id: 'channels', name: 'Channels', parts: [
      { id: 'leak', label: 'Potassium leak channel', description: 'Open at rest. Potassium drifts out through it, which leaves the inside negative.', at: [90, 180], shape: gate(60) },
      { id: 'nav', label: 'Voltage-gated sodium channel', description: 'Opens when the membrane depolarises, then inactivates within milliseconds. It makes the upstroke.', at: [220, 180], shape: gate(190) },
      { id: 'kv', label: 'Voltage-gated potassium channel', description: 'Opens more slowly and lets potassium out, which brings the voltage back down.', at: [360, 180], shape: gate(330) },
    ] },
    { id: 'pumps', name: 'Pump', parts: [
      { id: 'pump', label: 'Sodium–potassium pump', description: 'Uses energy to move three sodium ions out and two potassium ions in, keeping the gradients.', at: [504, 180], shape: gate(466, 76) },
    ] },
  ],
};

export const phases = [
  { title: 'Rest', text: 'The membrane sits near −70 mV. Potassium leak channels are open; voltage-gated sodium channels are closed but ready.' },
  { title: 'Rise to threshold', text: 'A stimulus depolarises a patch of membrane. If it reaches about −55 mV, enough sodium channels open to feed on themselves.' },
  { title: 'Depolarisation', text: 'Sodium rushes in. Each bit of depolarisation opens more channels, and the voltage overshoots zero.' },
  { title: 'Repolarisation', text: 'Sodium channels inactivate and voltage-gated potassium channels are open. Potassium leaves and the voltage falls.' },
  { title: 'Hyperpolarisation', text: 'In many neurons, potassium outflow carries the voltage briefly below the resting value.' },
  { title: 'Back to rest', text: 'Potassium channels close and sodium channels recover. The pump keeps the gradients up over the long run.' },
];

export const refractory = [
  { when: 'First 1–2 ms', title: 'Absolute refractory period', text: 'No stimulus, however strong, starts a second action potential. Sodium channels are inactivated.' },
  { when: 'Next 3–4 ms', title: 'Relative refractory period', text: 'A second one is possible, but only with a stronger stimulus than usual.' },
  { when: 'Afterwards', title: 'Ready again', text: 'The usual threshold is restored.' },
];

export const conduction = [
  { title: 'One patch fires', text: 'Sodium enters and current spreads inside the axon to the membrane next door.' },
  { title: 'Unmyelinated axon', text: 'Every neighbouring patch must be brought to threshold in turn, so the impulse creeps along continuously.' },
  { title: 'Myelinated axon', text: 'Myelin insulates long stretches. Current travels under it to the next node of Ranvier, where sodium channels are packed densely.' },
  { title: 'Saltatory conduction', text: 'The impulse is renewed node by node and appears to jump, which is much faster.' },
  { title: 'One direction', text: 'The patch just behind is still refractory, so the impulse cannot turn back.' },
];
