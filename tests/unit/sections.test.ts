import { describe, expect, it } from 'vitest';
import { sections } from '../../src/config/sections';

describe('section registry', () => {
  it('has unique, URL-safe slugs', () => {
    const slugs = sections.map((s) => s.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z]+(-[a-z]+)*$/);
  });
  it('fits the phone bar: Home, three sections and More', () => {
    expect(sections.filter((s) => s.primary)).toHaveLength(3);
  });
});
