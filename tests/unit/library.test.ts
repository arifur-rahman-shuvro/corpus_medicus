import { describe, expect, it } from 'vitest';
import { loadContent } from '../../src/core/content/load';
import { library } from '../../src/core/library';

describe('subject library', () => {
  const { records } = loadContent('tests/fixtures/valid/content');
  it('lists each subject with its published topics', () => {
    const [subject] = library(records);
    expect(subject?.name).toBe('ZZ Test Subject');
    expect(subject?.topics.every((t) => t.href.includes('topics/'))).toBe(true);
  });
  it('leaves out drafts', () => {
    const draft = { ...records, subjects: records.subjects.map((s) => ({ ...s, status: 'draft' as const })) };
    expect(library(draft)).toEqual([]);
  });
});
