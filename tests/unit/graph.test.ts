import { describe, expect, it } from 'vitest';
import { loadContent } from '../../src/core/content/load';
import { graphData } from '../../src/core/graph-data';
import { demoGraph } from '../../src/demo/graph';
import { around, prerequisitePath } from '../../src/engines/graph';

const all = ['mechanistic', 'structural', 'functional', 'prerequisite'];
const ids = (v: ReturnType<typeof around>) => v.nodes.map((n) => n.id).sort();

describe('the part of the map around an item', () => {
  it('goes one or two steps out', () => {
    expect(ids(around(demoGraph.edges, 'chain', 1, all))).toEqual(['chain', 'chainring', 'sprocket']);
    expect(ids(around(demoGraph.edges, 'chain', 2, all))).toEqual(['chain', 'chainring', 'gears', 'pedals', 'sprocket', 'wheel']);
  });
  it('follows only the chosen kinds', () => {
    expect(ids(around(demoGraph.edges, 'wheel', 1, ['structural']))).toEqual(['tyre', 'wheel']);
    expect(around(demoGraph.edges, 'wheel', 1, [])).toMatchObject({ edges: [], left: 0 });
  });
  it('keeps the nearest items and counts the rest', () => {
    const view = around(demoGraph.edges, 'chain', 2, all, 3);
    expect(ids(view)).toEqual(['chain', 'chainring', 'sprocket']);
    expect(view.left).toBe(3);
    expect(view.edges).toHaveLength(2);
  });
  it('orders what to learn first', () => expect(prerequisitePath(demoGraph.edges, 'sprocket')).toEqual(['levers', 'gears']));
  it('has only connections with both ends present in real data', () => {
    const { nodes, edges } = graphData(loadContent('tests/fixtures/valid/content').records);
    const known = new Set(nodes.map((n) => n.id));
    expect(edges.every((e) => known.has(e.sourceId) && known.has(e.targetId))).toBe(true);
  });
});
