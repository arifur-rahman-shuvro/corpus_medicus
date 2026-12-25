/** What to study next. Local rules, in order, each with its reason: ASSESSMENT_ENGINE.md section 8. */
import { prerequisitePath, type Edge } from './graph';
import type { Mastery } from './mastery';

export interface StudyTopic {
  id: string;
  title: string;
  conceptIds: string[];
  prerequisiteIds: string[];
}
export interface Suggestion {
  /** Stable, so that a dismissal can be remembered. */
  key: string;
  title: string;
  reason: string;
  /** The topic to open, when there is one. */
  topicId?: string | undefined;
}
export interface StudyState {
  due: number;
  mastery: Record<string, Mastery>;
  /** Topic id to the learner's own mark: 'done', 'in progress'. */
  progress: Record<string, string>;
  lastTopicId?: string | undefined;
  /** The chosen curriculum and the ids it maps, or nothing chosen. */
  path?: { name: string; targets: string[] } | undefined;
  dismissed?: ReadonlySet<string> | undefined;
}
export interface Catalogue {
  topics: StudyTopic[];
  concepts: Record<string, string>;
  /** Connections between concepts; only prerequisites are used. */
  edges: Edge[];
}

export function recommend({ topics, concepts, edges }: Catalogue, state: StudyState, limit = 5): Suggestion[] {
  const { mastery, progress, path } = state;
  const first = edges.filter((e) => e.type === 'prerequisite');
  const mapped = (ids: string[]) => !path || ids.some((id) => path.targets.includes(id));
  const note = (ids: string[]) => (mapped(ids) ? '' : ` Not mapped to ${path!.name}.`);
  const out: Suggestion[] = [];
  const add = (s: Suggestion) => {
    if (!state.dismissed?.has(s.key) && !out.some((o) => o.key === s.key)) out.push(s);
  };
  const concept = (id: string, reason: string) => {
    const topic = topics.find((t) => t.conceptIds.includes(id));
    add({ key: `concept:${id}`, title: concepts[id]!, reason: reason + note([id, ...(topic ? [topic.id] : [])]), topicId: topic?.id });
  };
  // The study path comes first, then the lowest estimate.
  const inState = (wanted: Mastery['state']) =>
    Object.entries(mastery)
      .filter(([id, m]) => m.state === wanted && concepts[id])
      .sort(([a, x], [b, y]) => Number(mapped([b])) - Number(mapped([a])) || (x.estimate ?? 0) - (y.estimate ?? 0));

  if (state.due > 0) add({ key: 'due', title: 'Review due cards', reason: `${state.due} ${state.due === 1 ? 'card is' : 'cards are'} due.` });
  for (const [id, m] of inState('weak')) {
    for (const before of prerequisitePath(first, id)) {
      if (concepts[before] && mastery[before]?.state !== 'mastered') concept(before, `Needed before ${concepts[id]}, which is weak.`);
    }
    concept(id, `Weak: ${m.reason}.`);
  }
  for (const [id, m] of inState('needs revision')) concept(id, `Needs revision: ${m.reason}.`);

  const done = (t: StudyTopic) =>
    progress[t.id] === 'done' || (t.conceptIds.length > 0 && t.conceptIds.every((c) => mastery[c]?.state === 'mastered'));
  const finished = new Set(topics.filter(done).map((t) => t.id));
  const next = topics.find(
    (t) => !finished.has(t.id) && progress[t.id] !== 'in progress' && t.prerequisiteIds.every((p) => finished.has(p)) && mapped([t.id, ...t.conceptIds]),
  );
  if (next) {
    add({
      key: `topic:${next.id}`,
      title: next.title,
      topicId: next.id,
      reason: `${next.prerequisiteIds.length ? 'You have done what it needs first.' : 'Needs nothing first.'} ${path ? `In ${path.name}.` : 'No study path chosen.'}`,
    });
  }
  const last = topics.find((t) => t.id === state.lastTopicId);
  if (last && !finished.has(last.id)) {
    add({ key: `topic:${last.id}`, title: last.title, topicId: last.id, reason: `You opened this last.${note([last.id, ...last.conceptIds])}` });
  }
  return out.slice(0, limit);
}
