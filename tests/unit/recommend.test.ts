import { describe, expect, it } from 'vitest';
import { loadContent } from '../../src/core/content/load';
import { studyCatalogue } from '../../src/core/study-catalogue';
import { demoStudy } from '../../src/demo/study';
import type { Mastery, MasteryState } from '../../src/engines/mastery';
import { recommend, type Catalogue, type StudyState } from '../../src/engines/recommend';

const m = (state: MasteryState, estimate = 0.5): Mastery => ({ state, estimate, reason: 'because' });
const none: StudyState = { due: 0, mastery: {}, progress: {} };
const catalogue: Catalogue = {
  topics: demoStudy.topics,
  concepts: { a: 'A', b: 'B', c: 'C' },
  edges: [{ id: '1', sourceId: 'a', targetId: 'b', type: 'prerequisite', explanation: '' }, { id: '2', sourceId: 'c', targetId: 'b', type: 'structural', explanation: '' }],
};
const keys = (state: Partial<StudyState>) => recommend(catalogue, { ...none, ...state }).map((s) => s.key);
const path = { name: 'Kitchen', targets: ['topic.demo-tea'] };

describe('what to study next', () => {
  it('starts a new learner on the first topic that needs nothing', () => {
    expect(recommend(catalogue, none)).toEqual([{ key: 'topic:topic.demo-levers', title: 'Levers and turning', topicId: 'topic.demo-levers', reason: 'Needs nothing first. No study path chosen.' }]);
  });
  it('puts due cards, then what a weak concept needs, then the weak concept, then revision', () => {
    expect(keys({ due: 2, mastery: { b: m('weak'), c: m('needs revision') } })).toEqual(['due', 'concept:a', 'concept:b', 'concept:c', 'topic:topic.demo-levers']);
  });
  it('does not ask for a mastered prerequisite, and skips unnamed concepts', () => {
    expect(keys({ mastery: { a: m('mastered'), b: m('weak'), z: m('weak') } })).toEqual(['concept:b', 'topic:topic.demo-levers']);
  });
  it('moves on when a topic is done', () => {
    expect(keys({ progress: { 'topic.demo-levers': 'done' } })).toEqual(['topic:topic.demo']);
  });
  it('follows the study path and says what is outside it', () => {
    const out = recommend(catalogue, { ...none, path, lastTopicId: 'topic.demo-levers', mastery: { c: m('weak') } });
    expect(out.map((s) => [s.key, s.reason])).toEqual([
      ['concept:c', 'Weak: because. Not mapped to Kitchen.'],
      ['topic:topic.demo-tea', 'Needs nothing first. In Kitchen.'],
      ['topic:topic.demo-levers', 'You opened this last. Not mapped to Kitchen.'],
    ]);
  });
  it('leaves out what was dismissed and keeps to the limit', () => {
    expect(keys({ due: 1, dismissed: new Set(['due']) })).toEqual(['topic:topic.demo-levers']);
    expect(recommend(catalogue, { ...none, due: 1 }, 1)).toHaveLength(1);
  });
  it('builds from real content without drafts', () => {
    const built = studyCatalogue(loadContent('tests/fixtures/valid/content').records);
    expect(built.topics.every((t) => built.pages[t.id])).toBe(true);
    expect(built.curricula.every((c) => c.status !== 'draft')).toBe(true);
  });
});
