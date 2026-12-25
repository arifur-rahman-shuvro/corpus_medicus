/** A non-medical map for trying out the Knowledge Graph. */
export const demoGraph = {
  nodes: [
    { id: 'pedals', name: 'Pedals', kind: 'concept' },
    { id: 'chainring', name: 'Front sprocket', kind: 'concept' },
    { id: 'chain', name: 'Chain', kind: 'concept' },
    { id: 'sprocket', name: 'Rear sprocket', kind: 'concept' },
    { id: 'wheel', name: 'Back wheel', kind: 'concept' },
    { id: 'tyre', name: 'Tyre', kind: 'concept' },
    { id: 'brake', name: 'Brake', kind: 'concept' },
    { id: 'levers', name: 'Levers and turning', kind: 'concept' },
    { id: 'gears', name: 'How gears work', kind: 'topic', href: 'demo/topic' },
  ] as { id: string; name: string; kind: 'concept' | 'topic'; href?: string }[],
  edges: [
    { id: 'g1', sourceId: 'pedals', targetId: 'chainring', type: 'mechanistic', explanation: 'The pedals turn the front sprocket.' },
    { id: 'g2', sourceId: 'chainring', targetId: 'chain', type: 'mechanistic', explanation: 'Its teeth pull the chain.' },
    { id: 'g3', sourceId: 'chain', targetId: 'sprocket', type: 'mechanistic', explanation: 'The chain turns the rear sprocket.' },
    { id: 'g4', sourceId: 'sprocket', targetId: 'wheel', type: 'mechanistic', explanation: 'The rear sprocket drives the wheel.' },
    { id: 'g5', sourceId: 'tyre', targetId: 'wheel', type: 'structural', explanation: 'The tyre sits on the rim of the wheel.' },
    { id: 'g6', sourceId: 'brake', targetId: 'wheel', type: 'functional', explanation: 'The brake slows the wheel by friction.' },
    { id: 'g7', sourceId: 'levers', targetId: 'gears', type: 'prerequisite', explanation: 'Gears are levers that turn.' },
    { id: 'g8', sourceId: 'gears', targetId: 'sprocket', type: 'prerequisite', explanation: 'Sprocket size only makes sense once gears do.' },
  ],
};
