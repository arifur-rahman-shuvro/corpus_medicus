/** Queries over typed, explained relationships. */
export interface Edge {
  id: string;
  sourceId: string;
  targetId: string;
  type: string;
  explanation: string;
}

export function neighbours<E extends Edge>(edges: readonly E[], nodeId: string, types?: string[], limit = 30): E[] {
  return edges
    .filter((e) => (e.sourceId === nodeId || e.targetId === nodeId) && (!types || types.includes(e.type)))
    .slice(0, limit);
}

/** Everything needed before `nodeId`, earliest first. Cycles are tolerated here and rejected at build. */
export function prerequisitePath(edges: readonly Edge[], nodeId: string): string[] {
  const seen = new Set<string>([nodeId]);
  const order: string[] = [];
  const visit = (node: string) => {
    for (const e of edges) {
      if (e.type !== 'prerequisite' || e.targetId !== node || seen.has(e.sourceId)) continue;
      seen.add(e.sourceId);
      visit(e.sourceId);
      order.push(e.sourceId);
    }
  };
  visit(nodeId);
  return order;
}

/**
 * The part of the graph around `focus`: items within `depth` connections, nearest first and at most
 * `limit`, with the connections among them. `left` counts items the limit dropped.
 */
export function around<E extends Edge>(edges: readonly E[], focus: string, depth: number, types: readonly string[], limit = 30) {
  const usable = edges.filter((e) => types.includes(e.type));
  const distance = new Map([[focus, 0]]);
  let frontier = [focus];
  for (let step = 1; step <= depth && frontier.length; step++) {
    const next: string[] = [];
    for (const node of frontier) {
      for (const e of usable) {
        const other = e.sourceId === node ? e.targetId : e.targetId === node ? e.sourceId : undefined;
        if (other === undefined || distance.has(other)) continue;
        distance.set(other, step);
        next.push(other);
      }
    }
    frontier = next;
  }
  const nodes = [...distance].slice(0, limit).map(([id, steps]) => ({ id, steps }));
  const shown = new Set(nodes.map((n) => n.id));
  return { nodes, edges: usable.filter((e) => shown.has(e.sourceId) && shown.has(e.targetId)), left: distance.size - nodes.length };
}
