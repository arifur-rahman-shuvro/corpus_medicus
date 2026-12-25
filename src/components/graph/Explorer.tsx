import { Component, lazy, Suspense, useState, type ReactNode } from 'react';
import { around, prerequisitePath, type Edge } from '../../engines/graph';

// The map library is large, so it is fetched only when asked for.
const GraphMap = lazy(() => import('./GraphMap'));

export interface GraphNode {
  id: string;
  name: string;
  kind: 'concept' | 'topic';
  /** Full address of the item's page. */
  href?: string | undefined;
}
export interface ExplorerProps {
  nodes: GraphNode[];
  edges: Edge[];
  start?: string;
}

class Guard extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override componentDidCatch() {
    this.props.onError();
  }
  override render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function Explorer({ nodes, edges, start }: ExplorerProps) {
  const sorted = [...nodes].sort((a, b) => a.name.localeCompare(b.name));
  const types = [...new Set(edges.map((e) => e.type))].sort();
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const [focus, setFocus] = useState(start ?? sorted[0]!.id);
  const [depth, setDepth] = useState(1);
  const [off, setOff] = useState<string[]>([]);
  const [map, setMap] = useState(false);
  const [problem, setProblem] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const view = around(edges, focus, depth, types.filter((t) => !off.includes(t)));
  const first = prerequisitePath(edges, focus);
  const name = (id: string) => byId.get(id)!.name;
  const pick = (id: string) => (
    <button type="button" className="linkish" onClick={() => setFocus(id)}>{name(id)}</button>
  );
  const chosen = byId.get(focus)!;

  const toggle = () => {
    setProblem(false);
    setAttempt((n) => n + 1);
    setMap(!map);
  };

  return (
    <>
      <label className="stack">
        <span>Start from</span>
        <select value={focus} onChange={(e) => setFocus(e.target.value)}>
          {sorted.map((n) => <option key={n.id} value={n.id}>{n.name} ({n.kind})</option>)}
        </select>
      </label>
      <label className="stack">
        <span>How far out</span>
        <select value={depth} onChange={(e) => setDepth(Number(e.target.value))}>
          <option value={1}>One step</option>
          <option value={2}>Two steps</option>
        </select>
      </label>
      <fieldset>
        <legend>Kinds of connection</legend>
        {types.map((t) => (
          <label key={t} className="check">
            <input type="checkbox" checked={!off.includes(t)} onChange={() => setOff(off.includes(t) ? off.filter((o) => o !== t) : [...off, t])} />
            {t}
          </label>
        ))}
      </fieldset>

      {chosen.href && <p><a href={chosen.href}>Open the page for {chosen.name}</a></p>}
      {first.length > 0 && (
        <>
          <h2>Learn first</h2>
          <ol>{first.map((id) => <li key={id}>{pick(id)}</li>)}</ol>
        </>
      )}
      <h2>Connections</h2>
      <p aria-live="polite" className="muted">
        {view.edges.length} {view.edges.length === 1 ? 'connection' : 'connections'} around {chosen.name}.
        {view.left > 0 && ` ${view.left} more items are not shown.`}
      </p>
      <ul className="links">
        {view.edges.map((e) => (
          <li key={e.id}>
            <p>{pick(e.sourceId)} → {pick(e.targetId)} <span className="muted">({e.type})</span></p>
            <p className="muted">{e.explanation}</p>
          </li>
        ))}
      </ul>

      <button type="button" aria-pressed={map} onClick={toggle}>Show map</button>
      {problem && <p className="notice warning" role="status">The map could not be shown. Check your connection, or download this page for offline use. The list above has the same connections.</p>}
      {map && (
        <Guard key={attempt} onError={() => { setMap(false); setProblem(true); }}>
          <Suspense fallback={<p>Loading the map…</p>}>
            <GraphMap
              nodes={view.nodes.map((n) => ({ ...byId.get(n.id)!, steps: n.steps }))}
              edges={view.edges}
              focus={focus}
              onSelect={setFocus}
            />
          </Suspense>
        </Guard>
      )}
    </>
  );
}
