/** The learner's study path and today's dismissed suggestions, kept with other settings on the device. */
import { recommend, type Catalogue, type Suggestion } from '../engines/recommend';
import { day } from '../engines/mastery';
import * as store from './store/records';

export interface Curriculum {
  id: string;
  name: string;
  version: string;
  status: string;
  targets: string[];
}
export interface StudyCatalogue extends Catalogue {
  curricula: Curriculum[];
  /** Page address for each topic. */
  pages: Record<string, string>;
}
export const pathFields = ['country', 'system', 'institution', 'curriculum', 'year', 'goals'] as const;
export type Pathway = Partial<Record<(typeof pathFields)[number], string>>;

const json = <T>(text: string | undefined): T | undefined => {
  try {
    return text ? (JSON.parse(text) as T) : undefined;
  } catch {
    return undefined;
  }
};

export const loadPathway = async (scope = ''): Promise<Pathway> => json<Pathway>(await store.setting(`pathway${scope}`)) ?? {};
export const loadProgress = async (): Promise<Record<string, string>> =>
  Object.fromEntries((await store.all<store.Progress>('progress')).map((p) => [p.targetId, p.state]));

/** `scope` keeps the demo's choices apart from real ones. */
export async function loadStudy(catalogue: StudyCatalogue, scope = '') {
  const pathway = await loadPathway(scope);
  const hidden = json<Record<string, string>>(await store.setting(`dismissed${scope}`)) ?? {};
  const today = day(Date.now());
  const due = await store.dueCards();
  const mastery = await store.masteryByConcept();
  const progress = await loadProgress();
  const topicIds = new Set(catalogue.topics.map((t) => t.id));
  const last = (await store.all<store.Visit>('history')).filter((v) => topicIds.has(v.targetId)).sort((a, b) => b.updated - a.updated)[0];
  const chosen = catalogue.curricula.find((c) => c.id === pathway.curriculum);
  const suggestions: Suggestion[] = recommend(catalogue, {
    due: due.length,
    mastery,
    progress,
    lastTopicId: last?.targetId,
    path: chosen,
    dismissed: new Set(Object.keys(hidden).filter((k) => hidden[k] === today)),
  });
  const started = due.length > 0 || Object.keys(mastery).length > 0 || Object.keys(progress).length > 0 || last !== undefined;
  return { pathway, due, mastery, suggestions, started };
}

export const savePathway = (pathway: Pathway, scope = '') => store.setSetting(`pathway${scope}`, JSON.stringify(pathway));

export async function dismiss(key: string, scope = ''): Promise<void> {
  const today = day(Date.now());
  const hidden = json<Record<string, string>>(await store.setting(`dismissed${scope}`)) ?? {};
  const kept = Object.fromEntries(Object.entries(hidden).filter(([, when]) => when === today));
  await store.setSetting(`dismissed${scope}`, JSON.stringify({ ...kept, [key]: today }));
}
