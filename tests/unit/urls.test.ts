import { describe, expect, it } from 'vitest';
import { withBase } from '../../src/core/urls';

describe('withBase', () => {
  const base = '/corpus_medicus';
  it('builds the home address', () => expect(withBase('', base)).toBe('/corpus_medicus/'));
  it('adds a trailing slash to pages', () => expect(withBase('atlas', base)).toBe('/corpus_medicus/atlas/'));
  it('keeps files as files', () => expect(withBase('/favicon.svg', base)).toBe('/corpus_medicus/favicon.svg'));
  it('does not double slashes', () => expect(withBase('/atlas/', `${base}/`)).toBe('/corpus_medicus/atlas/'));
  it('works at a domain root', () => expect(withBase('atlas', '/')).toBe('/atlas/'));
});
