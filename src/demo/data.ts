/** Deliberately non-medical data for trying out the tools. Not content, and never listed as a topic. */
import type { DiagramModel } from '../components/visual/Diagram';
import type { Question } from '../core/content/questions';

export const bicycle: DiagramModel = {
  title: 'Demo diagram: a bicycle',
  description: 'A side view: two wheels joined by a triangular frame, with pedals and a chain driving the back wheel.',
  width: 300,
  height: 180,
  layers: [
    { id: 'wheels', name: 'Wheels', parts: [
      { id: 'rear', label: 'Back wheel', description: 'Driven by the chain.', at: [60, 120], shape: { type: 'circle', cx: 60, cy: 120, r: 45 } },
      { id: 'front', label: 'Front wheel', description: 'Turns to steer.', at: [240, 120], shape: { type: 'circle', cx: 240, cy: 120, r: 45 } },
    ] },
    { id: 'frame', name: 'Frame', parts: [
      { id: 'frame', label: 'Frame', description: 'Holds everything together.', at: [150, 60], shape: { type: 'path', d: 'M60 120 110 50 200 50 145 120Z M200 50 240 120' } },
    ] },
    { id: 'drive', name: 'Drive', parts: [
      { id: 'pedals', label: 'Pedals', description: 'Your legs turn them.', at: [145, 135], shape: { type: 'circle', cx: 145, cy: 120, r: 16 } },
      { id: 'chain', label: 'Chain', description: 'Carries the turning force to the back wheel.', at: [100, 145], shape: { type: 'path', d: 'M60 128 145 136' } },
    ] },
  ],
};

export const teaSteps = [
  { title: 'Boil water', text: 'Fill the kettle and switch it on.' },
  { title: 'Steep', text: 'Pour over the tea and wait.' },
  { title: 'Serve', text: 'Remove the leaves and add what you like.' },
];

export const dayPlan = [
  { when: 'Morning', title: 'Read', text: 'Look over the plan.' },
  { when: 'Midday', title: 'Practise', text: 'Try some questions.' },
  { when: 'Evening', title: 'Review', text: 'Revisit what was hard.' },
];

export const shapes = {
  title: 'Demo comparison: two shapes',
  columns: ['Square', 'Triangle'] as [string, string],
  rows: [
    { feature: 'Sides', values: ['4', '3'] as [string, string] },
    { feature: 'Angle sum', values: ['360°', '180°'] as [string, string] },
  ],
};

export const links = [
  { id: 'rel.demo-1', sourceId: 'pedals', targetId: 'chain', type: 'mechanistic', explanation: 'Turning the pedals pulls the chain.' },
  { id: 'rel.demo-2', sourceId: 'chain', targetId: 'wheel', type: 'mechanistic', explanation: 'The chain turns the back wheel.' },
];
export const linkNames = { pedals: 'Pedals', chain: 'Chain', wheel: 'Back wheel' };

export const demoConcepts = { 'concept.demo': 'Demo: shapes and everyday things' };
export const demoPages = { 'topic.demo': 'demo/topic' };
export const demoTitles = { 'topic.demo': 'Demo topic: how a bicycle moves' };

const common = {
  schemaVersion: 1 as const,
  version: 1,
  status: 'draft' as const,
  updated: '2026-12-23',
  difficulty: 'beginner' as const,
  objectiveIds: ['objective.demo-01'],
  conceptIds: ['concept.demo'],
  referenceIds: [],
};
const sides = [
  { id: 'three', text: '3', explanation: 'That is a triangle.' },
  { id: 'four', text: '4' },
  { id: 'five', text: '5', explanation: 'That is a pentagon.' },
];
const shapePairs = [
  { id: 'a', prompt: 'Triangle', answer: '3 sides' },
  { id: 'b', prompt: 'Square', answer: '4 sides' },
  { id: 'c', prompt: 'Hexagon', answer: '6 sides' },
];
const labelPairs = [
  { id: 'one', prompt: 'Shape 1', answer: 'Circle' },
  { id: 'two', prompt: 'Shape 2', answer: 'Square' },
  { id: 'three', prompt: 'Shape 3', answer: 'Triangle' },
];

export const questions: Question[] = [
  { ...common, id: 'q.demo-mcq', format: 'mcq', stem: 'About squares', explanation: 'A square has four equal sides and four right angles.', statements: [{ id: 'a', text: 'All its sides are equal.', answer: true }, { id: 'b', text: 'It has five corners.', answer: false }] },
  { ...common, id: 'q.demo-sba', format: 'single-best-answer', stem: 'How many sides has a square?', explanation: 'A square has four sides.', options: sides, answer: 'four' },
  { ...common, id: 'q.demo-multi', format: 'multiple-response', stem: 'Which numbers are even?', explanation: 'Even numbers divide by two.', options: [{ id: 'two', text: '2' }, { id: 'three', text: '3' }, { id: 'eight', text: '8' }], answers: ['two', 'eight'] },
  { ...common, id: 'q.demo-image', format: 'image-identification', stem: 'Which number marks the circle?', explanation: 'Shape 1 is the circle.', options: [{ id: 'one', text: 'Shape 1' }, { id: 'two', text: 'Shape 2' }, { id: 'three', text: 'Shape 3' }], answer: 'one' },
  { ...common, id: 'q.demo-label', format: 'anatomy-labelling', stem: 'Label the shapes in the picture', explanation: 'Circle, square, triangle.', pairs: labelPairs },
  { ...common, id: 'q.demo-match', format: 'matching', stem: 'Match each shape to its sides', explanation: 'Count the edges.', pairs: shapePairs },
  { ...common, id: 'q.demo-drag', format: 'drag-and-drop', stem: 'Place each side count with its shape', explanation: 'Count the edges.', pairs: shapePairs },
  { ...common, id: 'q.demo-blank', format: 'fill-blank', stem: 'A week has ___ days.', explanation: 'Seven days.', blanks: [{ id: 'days', label: 'Number of days', accept: ['7', 'seven'] }] },
  { ...common, id: 'q.demo-order', format: 'pathway-ordering', stem: 'Put these days in order', explanation: 'Monday comes first here.', items: [{ id: 'mon', text: 'Monday' }, { id: 'tue', text: 'Tuesday' }, { id: 'wed', text: 'Wednesday' }, { id: 'thu', text: 'Thursday' }] },
  { ...common, id: 'q.demo-short', format: 'short-answer', stem: 'Why does ice float on water?', explanation: 'Compare densities.', modelAnswer: 'Ice is less dense than liquid water.' },
  { ...common, id: 'q.demo-viva', format: 'viva', stem: 'Explain how a bicycle chain helps you move.', explanation: 'Follow the force.', modelAnswer: 'It carries the turning force from the pedals to the back wheel.' },
  { ...common, id: 'q.demo-card', format: 'flashcard', stem: 'Front: the capital of Bangladesh', explanation: 'A general knowledge card.', back: 'Dhaka' },
  { ...common, id: 'q.demo-vignette', format: 'clinical-vignette', stem: 'Story format (non-medical): a rider pedals but the back wheel stays still. What is the most likely fault?', explanation: 'With no chain, pedal force cannot reach the wheel.', options: [{ id: 'chain', text: 'The chain has come off' }, { id: 'bell', text: 'The bell is broken' }, { id: 'light', text: 'The light is off' }], answer: 'chain' },
  { ...common, id: 'q.demo-graph', format: 'graph-interpretation', stem: 'In the cooling-drink graph, what happens to temperature over time?', explanation: 'It falls quickly, then more slowly, towards room temperature.', options: [{ id: 'fall', text: 'It falls and levels off' }, { id: 'rise', text: 'It rises steadily' }, { id: 'flat', text: 'It never changes' }], answer: 'fall' },
];

export const house: DiagramModel = {
  title: 'Demo plate: a toy house',
  description: 'A front view of a small house: walls under a pointed roof, a chimney on the right, a door in the middle and a window on the left.',
  width: 400,
  height: 300,
  layers: [
    { id: 'shell', name: 'Shell', parts: [
      { id: 'walls', label: 'Walls', description: 'Hold up the roof.', at: [262, 215], shape: { type: 'rect', x: 90, y: 130, width: 220, height: 120 } },
      { id: 'roof', label: 'Roof', description: 'Keeps the rain out.', at: [200, 100], shape: { type: 'path', d: 'M75 132 200 45 325 132Z' } },
      { id: 'chimney', label: 'Chimney', description: 'Carries smoke away.', at: [275, 72], shape: { type: 'rect', x: 260, y: 55, width: 30, height: 45 } },
    ] },
    { id: 'openings', name: 'Openings', parts: [
      { id: 'door', label: 'Door', description: 'The way in.', at: [202, 205], shape: { type: 'rect', x: 180, y: 175, width: 45, height: 75 } },
      { id: 'window', label: 'Window', description: 'Lets in light.', at: [137, 180], shape: { type: 'rect', x: 115, y: 160, width: 45, height: 40 } },
    ] },
  ],
};

export const houseSteps = [
  { title: 'Walls first', text: 'The walls go up before anything sits on them.', partIds: ['walls'], layerIds: ['shell'] },
  { title: 'Add the top', text: 'The roof keeps rain out and the chimney lets smoke out.', partIds: ['roof', 'chimney'], layerIds: ['shell'] },
  { title: 'Cut the openings', text: 'Now the openings appear: a way in and a way for light.', partIds: ['door', 'window'], layerIds: ['shell', 'openings'] },
];
