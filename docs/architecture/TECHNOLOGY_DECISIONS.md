# Technology Decision Comparison

**Status:** Proposed. Versions are npm `latest` on 2026-12-23 unless noted; pin exact versions in Phase 2. Accepted choices become ADRs in Phase 1.

| Area | Proposed | Alternatives | Reason and trade-off |
|---|---|---|---|
| Framework | Astro 7.5.3 (MIT) | Next.js static export, SvelteKit, Vite SPA | Static HTML with little JavaScript; alternatives ship more to the phone or need more custom content tooling |
| Interactive UI | React 19 islands | Preact, Svelte | Largest ecosystem for 3D and graphs; heavier than Preact |
| Node | 24 | 22 | Astro needs 22.23.4 or later; ts-fsrs 6 declares Node 24 |
| Language | TypeScript 6.0 | TypeScript 7.1 | `@astrojs/check` 0.9.12 accepts only 5 and 6 |
| Content | MDX + data files, Zod | Headless CMS | No server; reviewable in Git. Editing needs a developer or agent |
| Styling | CSS custom properties | Tailwind | Fewer dependencies; less ready-made utility |
| Database | Own small IndexedDB wrapper (ADR-004 amendment) | Dexie, idb, localForage | Dexie broke the script budget |
| Scheduling | ts-fsrs 6.0.1 | SM-2 custom | Maintained, published method; needs tuning evidence |
| Search | Pagefind 1.6.0 | Orama, FlexSearch | Indexes built HTML and loads in pieces; offline needed a service worker setting (see audit) |
| Offline | `workbox-build` as a post-build step | `@vite-pwa/astro` 2.0.5, hand-written worker | Trial: the plugin ran before the search index existed. The direct step is small and predictable; we write the registration and update prompt ourselves |
| 2D visuals | Own SVG, D3 modules as needed | ECharts | Small and accessible; more work for complex charts |
| Graph view | Cytoscape.js | React Flow, D3 force | Built for graphs; load only on graph pages |
| 3D | Three.js + React Three Fiber | model-viewer, Babylon.js | Needed for layer selection; load on demand. Decide finally in Phase 7 |
| Deep zoom | OpenSeadragon | Canvas viewer | Phase 7 |
| Medical imaging | Plain annotated image series first | Cornerstone3D, OHIF | A DICOM stack is far larger than teaching needs today |
| Equations | KaTeX at build | MathJax | Faster; fewer advanced features |
| Tests | Vitest 5, Playwright 1.66, axe | Jest, Cypress | Fits the Vite toolchain; real offline testing |

## Deferred

OHIF, Cornerstone3D, Mol*, NGL, Mermaid at runtime, animation libraries: add only when a topic needs one, with a licence and size check.
