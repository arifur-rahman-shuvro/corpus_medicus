/** Build-time only: what the recommendations can choose from. */
import type { Records } from './content/load';
import { isVisible, publishedTopics } from './content/schema';
import type { StudyCatalogue } from './study-path';
import { withBase } from './urls';

export function studyCatalogue(records: Records): StudyCatalogue {
  const topics = publishedTopics(records.topics);
  return {
    topics: topics.map(({ id, title, conceptIds, prerequisiteIds }) => ({ id, title, conceptIds, prerequisiteIds })),
    pages: Object.fromEntries(topics.map((t) => [t.id, withBase(`topics/${t.id.slice('topic.'.length)}`)])),
    concepts: Object.fromEntries(records.concepts.filter((c) => isVisible(c.status)).map((c) => [c.id, c.name])),
    edges: records.relationships.filter((r) => isVisible(r.status)).map(({ id, sourceId, targetId, type, explanation }) => ({ id, sourceId, targetId, type, explanation })),
    curricula: records.curricula
      .filter((c) => c.status !== 'draft' && c.status !== 'superseded')
      .map((c) => ({
        id: c.id,
        name: c.name,
        version: c.version,
        status: c.status,
        targets: records.mappings.filter((m) => m.curriculumId === c.id && m.status !== 'draft' && m.status !== 'superseded').map((m) => m.targetId),
      })),
  };
}
