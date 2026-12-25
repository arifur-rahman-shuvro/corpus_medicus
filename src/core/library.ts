/** Build-time only: subjects with their published topics. */
import type { Records } from './content/load';
import { isVisible, publishedTopics } from './content/schema';
import { withBase } from './urls';

export interface LibraryTopic {
  id: string;
  title: string;
  difficulty: string;
  href: string;
  conceptIds: string[];
  before: { title: string; href: string }[];
}
export interface LibrarySubject {
  id: string;
  name: string;
  description: string;
  category: 'preclinical' | 'paraclinical' | 'clinical';
  related: string[];
  topics: LibraryTopic[];
}

export function library(records: Records): LibrarySubject[] {
  const topics = publishedTopics(records.topics);
  const subjects = records.subjects.filter((s) => isVisible(s.status));
  const link = (id: string) => withBase(`topics/${id.slice('topic.'.length)}`);
  return subjects
    .map((s) => ({
      id: s.id,
      name: s.name,
      description: s.description,
      category: s.category,
      related: subjects.filter((o) => s.relatedSubjectIds.includes(o.id)).map((o) => o.name),
      topics: topics
        .filter((t) => t.subjectIds.includes(s.id))
        .map((t) => ({
          id: t.id,
          title: t.title,
          difficulty: t.difficulty,
          href: link(t.id),
          conceptIds: t.conceptIds,
          before: topics.filter((p) => t.prerequisiteIds.includes(p.id)).map((p) => ({ title: p.title, href: link(p.id) })),
        })),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}
