import cytoscape from 'cytoscape';
import { useEffect, useRef } from 'react';
import type { Edge } from '../../engines/graph';
import type { GraphNode } from './Explorer';

interface Props {
  nodes: (GraphNode & { steps: number })[];
  edges: Edge[];
  focus: string;
  onSelect: (id: string) => void;
}

/** A picture of the list above it: hidden from screen readers, which get the list. */
export default function GraphMap({ nodes, edges, focus, onSelect }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const graph = useRef<cytoscape.Core | undefined>(undefined);
  const select = useRef(onSelect);
  select.current = onSelect;
  const shown = `${focus}|${nodes.map((n) => n.id).join()}|${edges.map((e) => e.id).join()}`;

  useEffect(() => {
    // The library adds an inline style rule, which the security policy blocks, unless this ID exists.
    const id = '__________cytoscape_stylesheet';
    if (!document.getElementById(id)) document.head.append(Object.assign(document.createElement('meta'), { id }));
    const css = getComputedStyle(document.documentElement);
    const colour = (token: string) => css.getPropertyValue(token).trim();
    const cy = cytoscape({
      container: box.current,
      elements: [
        ...nodes.map((n) => ({ data: { id: n.id, label: n.name, steps: n.steps }, classes: `${n.kind}${n.id === focus ? ' focus' : ''}` })),
        ...edges.map((e) => ({ data: { id: `edge:${e.id}`, source: e.sourceId, target: e.targetId }, classes: e.type })),
      ],
      layout: { name: 'concentric', concentric: (n) => 10 - Number(n.data('steps')), levelWidth: () => 1, minNodeSpacing: 60, padding: 20, avoidOverlap: true },
      style: [
        { selector: 'node', style: { label: 'data(label)', color: colour('--text'), 'background-color': colour('--primary'), 'font-size': 14, 'text-wrap': 'wrap', 'text-max-width': '100px', 'text-valign': 'bottom', 'text-margin-y': 6, 'text-background-color': colour('--bg'), 'text-background-opacity': 1 } },
        // Topics differ by shape, not only colour.
        { selector: 'node.topic', style: { shape: 'round-rectangle' } },
        { selector: 'node.focus', style: { width: 44, height: 44, 'border-width': 4, 'border-color': colour('--text') } },
        { selector: 'edge', style: { width: 2, 'line-color': colour('--border-strong'), 'target-arrow-color': colour('--border-strong'), 'target-arrow-shape': 'triangle', 'curve-style': 'bezier'} },
        // What to learn first is dashed.
        { selector: 'edge.prerequisite', style: { 'line-style': 'dashed' } },
      ],
      autoungrabify: true,
      boxSelectionEnabled: false,
      userZoomingEnabled: false,
      minZoom: 0.3,
      maxZoom: 3,
    });
    cy.on('tap', 'node', (e) => select.current(e.target.id()));
    graph.current = cy;
    return () => cy.destroy();
  }, [shown]);

  const zoom = (factor: number) => {
    const cy = graph.current!;
    cy.zoom({ level: cy.zoom() * factor, renderedPosition: { x: cy.width() / 2, y: cy.height() / 2 } });
  };

  return (
    <>
      <p className="muted">Circles are concepts, squares are topics, dashed lines are what to learn first. Tap one to start from it. Drag to move.</p>
      <div ref={box} className="graph-map" aria-hidden="true" data-focus={focus} data-items={nodes.length} />
      <div className="row" role="group" aria-label="Map controls">
        <button type="button" onClick={() => zoom(1.25)}>Zoom in</button>
        <button type="button" onClick={() => zoom(0.8)}>Zoom out</button>
        <button type="button" onClick={() => graph.current!.fit(undefined, 20)}>Fit</button>
        {([['left', 60, 0], ['right', -60, 0], ['up', 0, 60], ['down', 0, -60]] as const).map(([name, x, y]) => (
          <button key={name} type="button" aria-label={`Move ${name}`} onClick={() => graph.current!.panBy({ x, y })}>{name[0]!.toUpperCase() + name.slice(1)}</button>
        ))}
      </div>
    </>
  );
}
