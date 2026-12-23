# Corpus Medica — Master Development Roadmap

**Status: Draft — owner approval required before implementation.**

This is the roadmap framework. The detailed task breakdown, technology choices, dependencies, estimates, risks, and exit criteria must be completed after a repository/technical audit and then explicitly approved by the owner.

## Phase 0 — Discovery and technical audit

- Confirm repository state, branch strategy, permissions, and current files.
- Inspect all existing project documents and requirements.
- Evaluate technical options against static hosting, offline-first requirements, accessibility, mobile performance, maintainability, and licensing.
- Identify architectural risks, unknowns, and conflicts.
- Deliver audit report, proposed architecture, risk register, and detailed roadmap.
- **Exit:** owner accepts the audit and approves the roadmap.

## Phase 1 — Product and architecture specification

- Finalize product requirements and non-goals.
- Finalize system architecture and technology decisions.
- Define content model, topic schemas, subject registry, curriculum registry, and provenance model.
- Define asset lifecycle, assessment contracts, local data model, and offline strategy.
- Define quality gates, privacy model, and release process.
- **Exit:** required specifications reviewed and approved.

## Phase 2 — Repository and application foundation

- Establish application stack and build tooling.
- Create maintainable source structure and design tokens.
- Build responsive shell, navigation, page layouts, themes, and reusable primitives.
- Add accessibility and performance baselines.
- **Constraint:** no real or fake production medical lessons.
- **Exit:** foundation builds and passes agreed UI, accessibility, and architecture checks.

## Phase 3 — Content and registry foundation

- Implement validated subject/topic/content schemas.
- Implement references, provenance, asset metadata, and content status.
- Implement global knowledge identifiers and relationships.
- Implement curriculum registry and versioned mappings.
- Add build-time validation.
- **Exit:** sample synthetic fixtures validate; no synthetic fixture is published as medical content.

## Phase 4 — Core learning and visualization engines

- Implement reusable topic experience renderer.
- Implement visual primitives, interactive diagrams, graph/timeline support, and simulation contracts.
- Implement reusable assessment/question types.
- Define scientific model documentation and validation requirements.
- **Exit:** reusable systems work with test fixtures and documented constraints.

## Phase 5 — Local personal learning systems

- Implement local notes, bookmarks, highlights, progress, assessment history, mastery, and revision scheduling.
- Add versioned storage schema, migration, export/import, and storage management.
- **Exit:** data integrity, migration, export/import, and local-only behavior verified.

## Phase 6 — PWA and offline

- Implement manifest, service worker, app-shell caching, and update lifecycle.
- Implement selective content/asset downloads and offline status.
- Implement storage quota awareness and recovery behavior.
- **Exit:** documented offline test matrix passes on supported browsers/devices.

## Phase 7 — Search and integrated learning environments

- Implement search and indexing.
- Integrate Subject Library, Visual Atlas, Science Lab, Clinical Lab, Knowledge Arena, Knowledge Graph, Revision Center, and Personal Learning Space.
- Implement curriculum-aware learning pathways and local adaptive recommendations.
- **Exit:** end-to-end learning workflows pass.

## Phase 8 — Quality, accessibility, and optimization

- Scientific content/asset validation framework.
- Unit, integration, schema, end-to-end, offline, accessibility, and performance tests.
- Responsive and mid-range Android checks.
- Security, privacy, licensing, and dependency review.
- **Exit:** release criteria met and known limitations documented.

## Phase 9 — Deployment and release

- Configure GitHub Actions and GitHub Pages.
- Validate base path, routing, PWA install, cache behavior, and production build.
- Deploy only with owner approval.
- **Exit:** production smoke tests pass and owner accepts release.

## Phase 10 — Progressive medical topic expansion

For each owner-requested topic:
1. Collect resources or receive explicit independent-research authorization.
2. Research and identify gaps.
3. Propose topic architecture and learning objectives.
4. Map relevant curricula using official evidence.
5. Audit required visual assets and interactions.
6. Obtain approval of the topic plan.
7. Produce content, assets, interactions, and assessments.
8. Perform scientific review and technical validation.
9. Integrate with all relevant platform environments.
10. Report completed, missing, and unverified items.

## Roadmap governance

- This roadmap is not approved merely because it exists in the repository.
- Each phase must have detailed deliverables, dependencies, complexity, risks, tests, and acceptance criteria.
- Do not skip or silently reorder phases.
- Propose material changes and obtain owner approval before proceeding.
- Update roadmap status only from verified work.
