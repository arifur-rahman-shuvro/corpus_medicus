import type { LibrarySubject } from '../core/library';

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
    { id: 'curriculum.demo', name: 'Demo kitchen course', version: '1', status: 'published', targets: ['topic.demo-tea'] },
  ],
  pages: { 'topic.demo': 'demo/topic', 'topic.demo-levers': 'demo/pendulum', 'topic.demo-tea': 'demo/topic' } as Record<string, string>,
};

const topic = (id: string, difficulty: string, before: string[] = []) => {
  const found = demoStudy.topics.find((t) => t.id === id)!;
  const page = (of: string) => ({ title: demoStudy.topics.find((t) => t.id === of)!.title, href: demoStudy.pages[of]! });
  return { id, title: found.title, difficulty, href: demoStudy.pages[id]!, conceptIds: found.conceptIds, before: before.map(page) };
};

export const demoLibrary: LibrarySubject[] = [
  { id: 'subject.demo-kitchen', name: 'Kitchen', description: 'Making simple things.', category: 'preclinical', related: [], topics: [topic('topic.demo-tea', 'beginner')] },
  { id: 'subject.demo-machines', name: 'Machines', description: 'Things with moving parts.', category: 'preclinical', related: ['Kitchen'], topics: [topic('topic.demo-levers', 'beginner'), topic('topic.demo', 'intermediate', ['topic.demo-levers'])] },
  { id: 'subject.demo-garden', name: 'Garden', description: 'Nothing has been written for this one.', category: 'clinical', related: [], topics: [] },
];
