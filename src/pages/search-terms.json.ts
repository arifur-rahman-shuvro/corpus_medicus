import { join } from 'node:path';
import { loadContent } from '../core/content/load';
import { publishedTopics } from '../core/content/schema';
import { demoTitles } from '../demo/data';

/** Titles and aliases, for spelling suggestions. Drafts are left out. */
export function GET() {
  const { records } = loadContent(join(process.cwd(), 'src/content'));
  const topics = publishedTopics(records.topics);
  const used = new Set(topics.flatMap((t) => t.conceptIds));
  const concepts = records.concepts.filter((c) => used.has(c.id)).flatMap((c) => [c.name, ...c.aliases]);
  return new Response(JSON.stringify([...topics.map((t) => t.title), ...concepts, ...Object.values(demoTitles), 'questions', 'flashcards', 'simulation']));
}
