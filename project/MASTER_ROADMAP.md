# Corpus Medica — Master Development Roadmap

**Version:** 1.0 · **Date:** 2026-12-23
**Status: Approved 2026-12-23 (DEC-2026-12-23-001). Phase 1 approved (DEC-2026-12-23-002); Phases 2 to 6 built and passed; Phase 7 in progress (Visual Atlas first step passed, Science Lab passed, Clinical Lab passed, Knowledge Arena passed, Knowledge Graph passed, Visual Learning Studio passed, adaptive study and Home dashboard passed, radiology viewer passed). Phase 8 in progress: regression, accessibility and performance passed; security and licence audit done, awaiting check; review rehearsal deferred to Phase 10. Phase 9 prepared, not released.**

Related: [Audit](../docs/audit/PHASE_0_AUDIT.md) · [Architecture](../docs/architecture/TECHNICAL_ARCHITECTURE.md) · [Technology decisions](../docs/architecture/TECHNOLOGY_DECISIONS.md) · [Repository structure](../docs/architecture/REPOSITORY_STRUCTURE.md) · [Risks](KNOWN_ISSUES.md) · [Open decisions](OPEN_DECISIONS.md) · [Requirements traceability](../docs/audit/REQUIREMENTS_TRACEABILITY.md)

## 1. Sequence

```mermaid
flowchart TD
  P0["0 Audit and roadmap"] -->|"G0 roadmap approved"| P1["1 Specifications"]
  P1 -->|"G1 specifications approved"| P2["2 Application foundation"]
  P2 --> P3["3 Content engine"]
  P3 --> P4["4 Learning engines"]
  P4 -->|"G2 foundation review"| P5["5 Personal learning"]
  P5 --> P6["6 Search and offline"]
  P6 -->|"G3 foundation complete"| P7["7 Learning environments"]
  P7 --> P8["8 Quality"]
  P8 -->|"G4 release approved"| P9["9 Release"]
  P9 --> P10["10 Topics, one at a time"]
  P10 -->|"G5 each topic plan approved"| P10
```

**Complexity** is relative (S, M, L, XL), not a time estimate. **Priority:** P1 needed for the foundation, P2 needed for the full product, P3 can wait.

## 2. Rules that apply to every phase

- **Entry:** dependencies met, required owner decisions recorded in `APPROVAL_LOG.md`.
- **Work:** focused branch, pull request, CI green (from Phase 2).
- **Exit:** acceptance criteria met with evidence; `PROJECT_STATUS.md`, `NEXT_TASK.md`, `TASK_BOARD.md`, `KNOWN_ISSUES.md` updated; report to the owner listing what was and was not verified.
- No skipping or reordering. Changes are proposed first.
- No real or placeholder medical lessons before Phase 10. Test fixtures are synthetic and never published.

## 3. Release milestones

| Milestone | After phase | What the owner gets |
|---|---|---|
| M1 Preview shell | 2 | A public preview URL with navigation and themes, no lessons |
| M2 Engines demonstrated | 4 | Reusable topic, assessment and simulation parts working on test data |
| M3 Foundation complete | 6 | Installable offline app with local study records and search |
| M4 Platform 1.0 | 9 | All environments released |
| M5 First topics | 10 | Three validation topics |

## Phase 0 — Discovery and technical audit · S · P1

**Depends on:** nothing.

| ID | Task |
|---|---|
| CM-001 | Audit repository and requirements |
| CM-002 | Evaluate technology, including a throwaway compatibility trial |
| CM-003 | Produce architecture, structure, risks, decisions and roadmap |
| CM-004 | Owner reviews and approves |

**Deliverables:** the documents linked above.
**Verification:** repository facts checked by command; trial results recorded; external facts linked.
**Done when (G0):** the owner gives explicit approval, recorded in `APPROVAL_LOG.md`.

## Phase 1 — Specifications and decisions · M · P1

**Goal:** close every specification gap before application code exists.
**Depends on:** G0.

| ID | Task |
|---|---|
| CM-101 | Product requirements and non-goals (`docs/product/`) |
| CM-102 | Decision records ADR-001 onward (`docs/decisions/`) |
| CM-103 | Content model, topic, subject, concept and reference specifications |
| CM-104 | Six missing international documents: curriculum registry, mapping system, examination frameworks, clinical regionalisation, terminology, update policy |
| CM-105 | Asset workflow, licence allow-list, `THIRD_PARTY_NOTICES.md` |
| CM-106 | Assessment, simulation, knowledge graph and clinical case specifications |
| CM-107 | Local data, backup format, offline, search and privacy specifications |
| CM-108 | Design system, accessibility, performance budgets, testing and release standards |
| CM-109 | Scientific review policy, including reviewer role and evidence of review |

**Risks:** documents contradicting each other; over-specifying. **Mitigation:** one owner document per subject, others link to it.
**Verification:** link check; every requirement in the traceability table maps to a document and a phase.
**Done when (G1):** no contradiction is open and the owner approves the specifications.

## Phase 2 — Application foundation · M · P1

**Goal:** an app that opens on the owner's phone.
**Depends on:** G1; decisions D-02 (preview) and D-06 (address).

| ID | Task |
|---|---|
| CM-201 | Astro, TypeScript (strict), Node 24, pinned versions and lockfile |
| CM-202 | Design tokens, light and dark themes, reduced motion |
| CM-203 | Responsive shell: desktop sidebar, mobile bottom bar and drawer |
| CM-204 | Entry pages for all environments with honest empty states |
| CM-205 | CI: type check, unit tests, build, link check, licence check, dependency audit |
| CM-206 | Preview deployment to GitHub Pages under the repository sub-path |
| CM-207 | Accessibility and performance baselines |

**Risks:** sub-path link errors; JavaScript bloat. **Mitigation:** one URL helper, budgets in CI.
**Verification:** Playwright at 360, 768 and 1280 px widths; axe scan; keyboard pass; Lighthouse.
**Done when:** CI is green, the preview opens on the owner's phone, no lessons exist.

## Phase 3 — Registries and content engine · L · P1

**Goal:** content that validates itself.
**Depends on:** Phase 2, CM-103, CM-104.

| ID | Task |
|---|---|
| CM-301 | Zod schemas: subject, topic, concept, objective, reference, asset |
| CM-302 | Curriculum registry, framework types, mappings with version and status |
| CM-303 | Typed relationships with required explanation and evidence |
| CM-304 | Regional guideline layer with jurisdiction and dates |
| CM-305 | Build-time integrity checks: IDs, references, assets, cycles in prerequisites |
| CM-306 | Status rules: nothing is `reviewed` without a reviewer and date |

**Risks:** schema changes later. **Mitigation:** schema version field and migration scripts.
**Verification:** unit tests including deliberately broken fixtures that must fail the build.
**Done when:** fixtures validate, broken ones fail, none appear in the production output.

## Phase 4 — Core learning engines · XL · P1

**Goal:** reusable parts every topic uses.
**Depends on:** Phase 3, CM-106.

| ID | Task |
|---|---|
| CM-401 | Topic renderer with optional, subject-aware sections and citations |
| CM-402 | SVG diagrams: hotspots, labels, layers, zoom, text alternative |
| CM-403 | Graphs, timelines, step-through mechanisms, comparisons |
| CM-404 | Assessment engine: all formats in Master Plan 9.1, deterministic scoring, feedback |
| CM-405 | Flashcards |
| CM-406 | Simulation contract: variables, units, equations, assumptions, ranges, limits |
| CM-407 | Knowledge graph data model and queries |

Deliver in three reviewable parts: 4a (401–403), 4b (404–405), 4c (406–407).

**Risks:** abstractions that real topics do not fit. **Mitigation:** fixtures shaped like anatomy, physiology and biochemistry; revisit in Phase 10.
**Verification:** unit tests for scoring and maths; keyboard, touch and screen-reader checks.
**Done when (G2):** each engine works on fixtures and the owner has reviewed the preview.

**Added during build:** a `/demo/` page with clearly non-medical data, because test fixtures are never published and the owner needs something to review. It is not indexed and uses the same engines as real topics. Maps, concept-graph drawing and other chart types wait for a topic that needs them.

## Phase 5 — Personal learning · L · P1

**Goal:** the study record stays on the device and can be restored.
**Depends on:** Phase 4, CM-107.

| ID | Task |
|---|---|
| CM-501 | Versioned IndexedDB schema and migrations |
| CM-502 | Notes, bookmarks, highlights, history, journal, preferences |
| CM-503 | Progress and assessment history |
| CM-504 | Mastery states from several signals, with a visible reason |
| CM-505 | Spaced-repetition scheduling with ts-fsrs, algorithm version stored |
| CM-506 | Export, import with validation, safe deletion, storage usage |

**Risks:** lost data through eviction or a faulty upgrade. **Mitigation:** persistence request, backup reminders, migration tests from every earlier version.
**Verification:** migration, corrupt-import and round-trip tests; network log shows no personal data sent.
**Done when:** export then import on a clean browser restores all records.

## Phase 6 — Search and offline · L · P1

**Goal:** install and study without internet.
**Depends on:** Phase 5.

| ID | Task |
|---|---|
| CM-601 | Pagefind index with subject, curriculum, type and difficulty filters; synonyms |
| CM-602 | Manifest, icons, install support |
| CM-603 | Service worker built **after** the search index, with Workbox |
| CM-604 | Per-topic and per-subject downloads, heavy assets opt-in |
| CM-605 | Storage controls, update prompt, offline and error states |

**Risks:** stale or partial caches. **Mitigation:** versioned caches, atomic topic downloads, recovery action.
**Verification:** Playwright with network off (pages and search), update from a previous build, removal of a download; manual test on the owner's phone and, if available, an iPhone.
**Done when (G3):** the offline matrix passes and the foundation Definition of Done (Master Plan 33) is met.

## Phase 7 — Learning environments · XL · P2

**Depends on:** G3. Each part gets a short plan and check before the next.

| ID | Task |
|---|---|
| CM-701 | Visual Atlas: structure explorer, image deep zoom, radiology viewer, first 3D viewer with 2D fallback |
| CM-702 | Science Lab |
| CM-703 | Clinical Lab: progressive-disclosure cases |
| CM-704 | Knowledge Arena: custom and timed tests, specialised challenges |
| CM-705 | Knowledge Graph exploration |
| CM-706 | Visual Learning Studio |
| CM-707 | Adaptive paths, Revision Center, curriculum selection, Home dashboard |
| CM-708 | Subject Library page (added 2026-12-25, DEC-2026-12-25-004) |

**Risks:** slow 3D on mid-range Android; licence problems with imaging or models. **Mitigation:** load on demand, size budgets, per-asset licence record.
**Verification:** end-to-end journeys per environment on fixtures; memory check on a real phone.
**Done when:** every environment completes its journey, including with WebGL off. No bulk content.

## Phase 8 — Quality and optimisation · L · P1

**Depends on:** Phase 7.

| ID | Task |
|---|---|
| CM-801 | Full regression: unit, integration, end-to-end, offline |
| CM-802 | WCAG 2.2 AA review, automated and manual |
| CM-803 | Performance and memory against budgets on a mid-range Android phone |
| CM-804 | Security, privacy, dependency and licence audit |
| CM-805 | Scientific review process rehearsal with the named reviewer. Deferred to before the first topic review in Phase 10 (DEC-2026-12-25-009) |

**Done when:** no critical or high issue is open; known limitations are published.

## Phase 9 — Release · S · P1

**Depends on:** Phase 8 and owner approval (G4).

| ID | Task |
|---|---|
| CM-901 | Production workflow with manual approval step |
| CM-902 | Final address, base path, install and cache checks |
| CM-903 | Smoke tests, release notes, rollback procedure |

**Done when:** the live site passes smoke tests and the owner accepts it.

## Phase 10 — Medical topics · L to XL each · ongoing

**Depends on:** Phase 9; a named medical reviewer for any topic to become `reviewed`.
**Process:** [Topic authoring workflow](../docs/content/TOPIC_AUTHORING_WORKFLOW.md): resources → architecture, curriculum plan, asset audit → **owner approval (G5)** → production → scientific review → integration → tests → report.

| ID | Validation topic | Proves |
|---|---|---|
| CM-1001 | Brachial plexus | Anatomy, layers, 3D |
| CM-1002 | Cardiac cycle | Simulation and graphs |
| CM-1003 | Glycolysis | Pathways and cross-topic links |

After these, the owner chooses topics one at a time. Large topics (for example Heart) are released in parts.

**Done when (per topic):** essential items are complete, status matches the review actually performed, gaps are listed.

## 4. Progressive tracks

| Track | Built initially | Added later |
|---|---|---|
| A. International infrastructure | Phases 3 and 6: registry, mappings, filters | — |
| B. Curriculum mappings | None | Per topic in Phase 10: UK, Bangladesh, India, US, IFOM, custom |
| C. Examination preparation | Phase 4 engine, Phase 7 timed tests | Per-exam blueprints and questions, after official verification |
| D. Country-specific clinical content | Phase 3 regional layer | Per topic, dated and source-linked |

## 5. Status

Current status lives in [TASK_BOARD.md](TASK_BOARD.md).
