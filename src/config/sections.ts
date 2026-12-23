/** The single registry of app sections. Navigation, home cards and empty pages all read it. */
export interface Section {
  slug: string;
  title: string;
  short: string;
  summary: string;
  /** What the learner will be able to do, shown until the section is built. */
  planned: string;
  phase: number;
  /** Shown directly in the phone bottom bar. */
  primary?: boolean;
}

export const sections: readonly Section[] = [
  { slug: 'subjects', title: 'Subject Library', short: 'Library', primary: true, phase: 3,
    summary: 'Subjects and topics from preclinical to clinical.',
    planned: 'Browse subjects, follow prerequisites and open topics.' },
  { slug: 'search', title: 'Search', short: 'Search', primary: true, phase: 6,
    summary: 'Find topics, concepts and references, online or offline.',
    planned: 'Search all content, with filters by subject, type and curriculum.' },
  { slug: 'revision', title: 'Revision Center', short: 'Revise', primary: true, phase: 7,
    summary: 'Spaced repetition and weak concepts.',
    planned: 'Review what is due and see why each item is suggested.' },
  { slug: 'atlas', title: 'Visual Atlas', short: 'Atlas', phase: 7,
    summary: 'Explore structures, layers and images.',
    planned: 'Explore diagrams, microscopy, imaging and 3D structures.' },
  { slug: 'science-lab', title: 'Science Lab', short: 'Science', phase: 7,
    summary: 'Change variables and watch mechanisms respond.',
    planned: 'Run physiology and biochemistry simulations with stated assumptions.' },
  { slug: 'clinical-lab', title: 'Clinical Lab', short: 'Clinical', phase: 7,
    summary: 'Practise clinical reasoning on invented cases.',
    planned: 'Work through cases step by step with feedback.' },
  { slug: 'arena', title: 'Knowledge Arena', short: 'Arena', phase: 7,
    summary: 'Questions, flashcards and timed tests.',
    planned: 'Build your own test and learn from each answer.' },
  { slug: 'graph', title: 'Knowledge Graph', short: 'Graph', phase: 7,
    summary: 'See how concepts connect across subjects.',
    planned: 'Follow explained links between concepts.' },
  { slug: 'studio', title: 'Visual Learning Studio', short: 'Studio', phase: 7,
    summary: 'Diagrams beside explanations.',
    planned: 'Zoom, toggle layers, step through mechanisms and test recall.' },
  { slug: 'my-learning', title: 'Personal Learning Space', short: 'Mine', phase: 5,
    summary: 'Notes, bookmarks and progress, kept on your device.',
    planned: 'Keep notes and progress, and export or import a backup.' },
];
