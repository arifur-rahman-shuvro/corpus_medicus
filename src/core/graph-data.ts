/** Build-time only: published concepts, topics and the connections between them. */
import type { Edge } from '../engines/graph';
import type { Records } from './content/load';
import { isVisible, publishedTopics } from './content/schema';

export function graphData(records: Records) {
  const topics = publishedTopics(records.topics);
  const nodes = [
    ...records.concepts.filter((c) => isVisible(c.status)).map((c) => ({ id: c.id, name: c.name, kind: 'concept' as const })),
    ...topics.map((t) => ({ id: t.id, name: t.title, kind: 'topic' as const, slug: t.id.slice('topic.'.length) })),
  ];
  const known = new Set(nodes.map((n) => n.id));
  const edges: Edge[] = [
    ...records.relationships.filter((r) => isVisible(r.status)).map(({ id, sourceId, targetId, type, explanation }) => ({ id, sourceId, targetId, type, explanation })),
    ...topics.flatMap((t) => t.prerequisiteIds.map((p) => ({ id: `${p}>${t.id}`, sourceId: p, targetId: t.id, type: 'prerequisite', explanation: `Listed as needed before ${t.title}.` }))),
  ].filter((e) => known.has(e.sourceId) && known.has(e.targetId));
  return { nodes, edges };
}
