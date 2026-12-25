/** The single registry of app sections. Navigation, home cards and section pages all read it. */
export interface Section {
  slug: string;
  title: string;
  short: string;
  summary: string;
  /** Shown directly in the phone bottom bar. */
  primary?: boolean;
}

export const sections: readonly Section[] = [
  { slug: 'subjects', title: 'Subject Library', short: 'Library', primary: true,
    summary: 'Subjects and topics from preclinical to clinical.' },
  { slug: 'search', title: 'Search', short: 'Search', primary: true,
    summary: 'Find topics, concepts and references, online or offline.' },
  { slug: 'revision', title: 'Revision Center', short: 'Revise', primary: true,
    summary: 'Spaced repetition and weak concepts.' },
  { slug: 'atlas', title: 'Visual Atlas', short: 'Atlas',
    summary: 'Explore structures, layers and images.' },
  { slug: 'science-lab', title: 'Science Lab', short: 'Science',
    summary: 'Change variables and watch mechanisms respond.' },
  { slug: 'clinical-lab', title: 'Clinical Lab', short: 'Clinical',
    summary: 'Practise clinical reasoning on invented cases.' },
  { slug: 'arena', title: 'Knowledge Arena', short: 'Arena',
    summary: 'Questions, flashcards and timed tests.' },
  { slug: 'graph', title: 'Knowledge Graph', short: 'Graph',
    summary: 'See how concepts connect across subjects.' },
  { slug: 'studio', title: 'Visual Learning Studio', short: 'Studio',
    summary: 'Diagrams beside explanations.' },
  { slug: 'my-learning', title: 'Personal Learning Space', short: 'Mine',
    summary: 'Notes, bookmarks and progress, kept on your device.' },
];
