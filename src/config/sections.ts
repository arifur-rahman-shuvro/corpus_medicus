/** The single registry of app sections. Navigation, home cards and section pages all read it. */
export const groups = ['Learn', 'Practise', 'Retain', 'Explore', 'My space'] as const;
export type Group = (typeof groups)[number];

export interface Section {
  slug: string;
  title: string;
  short: string;
  summary: string;
  /** Shown directly in the phone bottom bar. */
  primary?: boolean;
  /** Where it sits in the learner's journey. */
  group: Group;
}

export const sections: readonly Section[] = [
  { slug: 'subjects', group: 'Learn', title: 'Subject Library', short: 'Library', primary: true,
    summary: 'Subjects and topics from preclinical to clinical.' },
  { slug: 'search', group: 'Explore', title: 'Search', short: 'Search', primary: true,
    summary: 'Find topics, concepts and references, online or offline.' },
  { slug: 'revision', group: 'Retain', title: 'Revision Center', short: 'Revise', primary: true,
    summary: 'Spaced repetition and weak concepts.' },
  { slug: 'atlas', group: 'Learn', title: 'Visual Atlas', short: 'Atlas',
    summary: 'Explore structures, layers and images.' },
  { slug: 'science-lab', group: 'Learn', title: 'Science Lab', short: 'Science',
    summary: 'Change variables and watch mechanisms respond.' },
  { slug: 'clinical-lab', group: 'Practise', title: 'Clinical Lab', short: 'Clinical',
    summary: 'Practise clinical reasoning on invented cases.' },
  { slug: 'arena', group: 'Practise', title: 'Knowledge Arena', short: 'Arena',
    summary: 'Questions, flashcards and timed tests.' },
  { slug: 'graph', group: 'Explore', title: 'Knowledge Graph', short: 'Graph',
    summary: 'See how concepts connect across subjects.' },
  { slug: 'studio', group: 'Learn', title: 'Visual Learning Studio', short: 'Studio',
    summary: 'Diagrams beside explanations.' },
  { slug: 'my-learning', group: 'My space', title: 'Personal Learning Space', short: 'Mine',
    summary: 'Notes, bookmarks and progress, kept on your device.' },
];
