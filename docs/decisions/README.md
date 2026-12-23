# Decision Records

**Task:** CM-102. Accepted by DEC-2026-12-23-001 (technology and licensing as proposed in Phase 0). A change needs a new record that supersedes the old one, and owner approval.

| ADR | Decision |
|---|---|
| [001](ADR-001-static-offline-first.md) | Static, offline-first, no backend |
| [002](ADR-002-framework-and-runtime.md) | Astro, React islands, TypeScript 6, Node 24 |
| [003](ADR-003-content-format.md) | MDX and data files checked with Zod |
| [004](ADR-004-local-data.md) | IndexedDB behind one module, file backup |
| [005](ADR-005-search-and-offline.md) | Pagefind, then Workbox as a post-build step |
| [006](ADR-006-visuals.md) | Own SVG first; heavy libraries on demand |
| [007](ADR-007-licensing.md) | Permissive licences; rights reserved for own work |
| [008](ADR-008-testing-and-delivery.md) | Vitest, Playwright, axe; pull requests to main |
