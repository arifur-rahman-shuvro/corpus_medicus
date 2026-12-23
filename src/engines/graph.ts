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
