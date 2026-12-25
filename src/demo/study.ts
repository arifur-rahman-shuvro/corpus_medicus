/** A non-medical course for trying out study paths and suggestions. */
export const demoStudy = {
  topics: [
    { id: 'topic.demo-levers', title: 'Levers and turning', conceptIds: [], prerequisiteIds: [] },
    { id: 'topic.demo', title: 'Demo topic: how a bicycle moves', conceptIds: ['concept.demo'], prerequisiteIds: ['topic.demo-levers'] },
    { id: 'topic.demo-tea', title: 'Making tea', conceptIds: [], prerequisiteIds: [] },
  ],
  concepts: { 'concept.demo': 'Demo: shapes and everyday things' },
  edges: [],
  curricula: [
    { id: 'curriculum.demo', name: 'Demo kitchen course', version: '1', status: 'in-review', targets: ['topic.demo-tea'] },
  ],
  pages: { 'topic.demo': 'demo/topic', 'topic.demo-levers': 'demo/pendulum', 'topic.demo-tea': 'demo/topic' } as Record<string, string>,
};
