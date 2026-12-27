# Corpus Medicus

**A global, curriculum-adaptive medical learning ecosystem.**

Corpus Medicus is designed to help medical students understand, visualize, connect, apply, and revise medical knowledge through an integrated learning environment. It is intended for learners across countries and medical education systems—not one national syllabus.

## Product principles

- **Understand before memorizing.**
- **Visualize complex concepts.**
- **Connect basic science with clinical medicine.**
- **Learn through interaction and experimentation.**
- **Maintain scientific accuracy and traceable sources.**
- **Adapt learning pathways without duplicating core medical knowledge.**
- **Work offline where content and browser capabilities permit.**

## Read this repository in order

1. [Project overview](project/PROJECT_OVERVIEW.md) — what this product is and is not.
2. [Agent instructions](AGENTS.md) — mandatory rules for AI agents and developers.
3. [Claude instructions](CLAUDE.md) — Claude-specific workflow.
4. [Project status](project/PROJECT_STATUS.md) — verified current state.
5. [Master roadmap](project/MASTER_ROADMAP.md) — approved development sequence.
6. [Next task](project/NEXT_TASK.md) — the single next actionable task.
7. [Architecture overview](docs/architecture/SYSTEM_OVERVIEW.md) — system boundaries and design.
8. [International education architecture](docs/international/GLOBAL_EDUCATION_ARCHITECTURE.md).
9. [Topic authoring workflow](docs/content/TOPIC_AUTHORING_WORKFLOW.md).
10. [Phase 0 audit](docs/audit/PHASE_0_AUDIT.md) and [requirements traceability](docs/audit/REQUIREMENTS_TRACEABILITY.md).
11. [Technical architecture](docs/architecture/TECHNICAL_ARCHITECTURE.md), [technology decisions](docs/architecture/TECHNOLOGY_DECISIONS.md) and [repository structure](docs/architecture/REPOSITORY_STRUCTURE.md).
12. [Open decisions](project/OPEN_DECISIONS.md), [risks](project/KNOWN_ISSUES.md) and [improvement backlog](project/IMPROVEMENT_BACKLOG.md).

13. Specifications: [product](docs/product/PRODUCT_REQUIREMENTS.md), [decisions](docs/decisions/README.md), [content model](docs/content/CONTENT_MODEL.md), [assets](docs/assets/ASSET_WORKFLOW.md), [assessment](docs/architecture/ASSESSMENT_ENGINE.md), [simulation](docs/architecture/SIMULATION_ENGINE.md), [graph](docs/architecture/KNOWLEDGE_GRAPH.md), [local data](docs/architecture/LOCAL_DATA.md), [offline](docs/architecture/OFFLINE_AND_SEARCH.md), [privacy](docs/privacy/PRIVACY.md), [design](docs/design/DESIGN_SYSTEM.md), [testing](docs/testing/TESTING_AND_RELEASE.md), [sources and corrections](docs/content/CORRECTIONS.md).

## Run it

Try the learning tools with non-medical test data at `/demo/`.

Node 24. `npm ci`, then `npm run dev`. `npm run verify` runs every check (set `CHROME_PATH` to use an installed Chrome, or run `npx playwright install chromium` once).

## Current status

Phases 0 and 1 are approved. Phases 2 (application frame), 3 (content engine), 4 (learning engines), 5 (personal learning) and 6 (search and offline) are built; Phase 7 has started with the [Visual Atlas](docs/product/VISUAL_ATLAS_PLAN.md), [Science Lab](docs/product/SCIENCE_LAB_PLAN.md), [Clinical Lab](docs/product/CLINICAL_LAB_PLAN.md), [Knowledge Arena](docs/product/KNOWLEDGE_ARENA_PLAN.md), [Knowledge Graph](docs/product/KNOWLEDGE_GRAPH_PLAN.md), [Visual Learning Studio](docs/product/VISUAL_LEARNING_STUDIO_PLAN.md), [adaptive study](docs/product/ADAPTIVE_STUDY_PLAN.md), the [Subject Library](docs/product/SUBJECT_LIBRARY_PLAN.md) and the [radiology viewer](docs/product/RADIOLOGY_VIEWER_PLAN.md). Phase 8 (quality) is under way: see the [accessibility review](docs/testing/ACCESSIBILITY_REVIEW.md), [baselines](docs/testing/BASELINES.md) and [security audit](docs/testing/SECURITY_AUDIT.md). Release steps are in [release and rollback](docs/release/RELEASE.md); nothing has been released. The first medical lesson is the action potential (0.24.0). See [project status](project/PROJECT_STATUS.md).

## Non-negotiable architecture direction

The approved product direction is a static-first, offline-first application, intended for static hosting such as GitHub Pages. User learning data is local to the browser/device. No backend, hosted database, mandatory account system, cloud profile, or cloud synchronization may be introduced without explicit owner approval.

The exact implementation stack and detailed architecture must be confirmed through repository audit, technical evaluation, and an owner-approved roadmap before implementation.

## Development rule

**Plan first. Obtain approval. Implement one phase at a time. Verify before marking complete.**

AI agents must not infer approval from a request to inspect, research, or propose. Read [AGENTS.md](AGENTS.md) before making changes.

## Repository map

- `project/` — current state, roadmap, task handoff, approvals.
- `docs/` — product, architecture, internationalization, content, and development specifications.
- `src/` — application source, content and registries, to be introduced during approved implementation.
- `public/` — static assets, to be introduced when needed.
- `tests/` — automated tests, to be introduced with implementation.
- `.github/` — repository collaboration and CI workflows.
- `.claude/` — Claude-specific rules and reusable workflows.

Do not create large collections of empty directories. Add structure when a real, approved deliverable needs it.

## Ownership and governance

The project owner makes product, scope, architecture, destructive-change, and release decisions. Contributors and AI agents may independently make low-risk implementation decisions within approved scope, but must document material decisions.
