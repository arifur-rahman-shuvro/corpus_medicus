# Technical Architecture Proposal

**Status:** Proposed, awaiting approval. Extends [SYSTEM_OVERVIEW.md](SYSTEM_OVERVIEW.md). Choices are compared in [TECHNOLOGY_DECISIONS.md](TECHNOLOGY_DECISIONS.md).

## 1. Layers

```mermaid
flowchart TB
  CONTENT["content: MDX and data files"] --> CORE["core: schemas, registries, integrity checks"]
  CORE --> PAGES["pages: Astro static HTML"]
  ENGINES["engines: pure TypeScript logic"] --> ISLANDS["experiences: React islands"]
  ISLANDS --> PAGES
  ISLANDS --> DATA["core/local-data: the only database access"]
  DATA --> IDB[("IndexedDB on the device")]
  PAGES --> BUILD["build: Astro, then Pagefind, then service worker"]
```

**Dependency rules** (checked in CI): engines import no UI, browser storage or content files; content imports no components; only `core/local-data` opens the database.

## 2. Knowledge model

```mermaid
erDiagram
  SUBJECT }o--o{ TOPIC : contains
  TOPIC }o--o{ CONCEPT : teaches
  TOPIC ||--o{ OBJECTIVE : has
  CONCEPT }o--o{ CONCEPT : relates
  CURRICULUM ||--o{ OUTCOME : defines
  OUTCOME }o--o{ OBJECTIVE : mapping
  QUESTION }o--o{ OBJECTIVE : assesses
  TOPIC }o--o{ REFERENCE : cites
  TOPIC }o--o{ ASSET : uses
```

Curriculum data points at knowledge; knowledge never points at a curriculum. Adding a country adds files, not code.

### Identifiers

`<type>.<kebab-slug>`, for example `subject.anatomy`, `topic.heart`, `concept.cardiac-cycle`. IDs are never reused or renamed; a retired ID keeps a `replacedBy` pointer, because personal records refer to it.

### Core contracts

| Record | Required fields |
|---|---|
| Topic | id, title, subjectIds, difficulty, prerequisites, objectiveIds, status, version, schemaVersion |
| Reference | id, title, authors or body, edition or version, year, URL or DOI, accessDate |
| Asset | id, path, type, objective, source, licence, attribution, validation, status |
| Question | id, format, stem, options, answer, per-option explanation, objectiveIds, referenceIds, difficulty, reviewStatus |
| Curriculum | id, framework type, authority, geography, version, source, dates, status |
| Mapping | curriculumId, outcomeId, targetId, depth, priority, evidence, rationale, status, reviewer, reviewDue |
| Relationship | sourceId, targetId, type, explanation, evidence, status |
| Simulation | id, variables with units and ranges, equations, assumptions, limitations, test cases |

Content status: `draft`, `in-review`, `reviewed`, `needs-update`. Mapping status adds `verified` and `superseded`. `reviewed` requires reviewer and date, enforced at build.

## 3. Engines

| Engine | Input → output |
|---|---|
| Content | files → validated registries |
| Assessment | question and response → score and feedback |
| Simulation | parameters → values and series |
| Curriculum | pathway selection → ordering and emphasis (never removal) |
| Knowledge | relationships → neighbours, prerequisite paths |
| Mastery | attempt history → state and reason |
| Revision | review result → next due date |
| Search | query and filters → results |
| Asset | registry → paths, licences, offline size |

All are deterministic and unit-tested; time and randomness are passed in.

## 4. Local data

| Store | Holds |
|---|---|
| IndexedDB (`corpus-medica.v1`) | notes, bookmarks, highlights, progress, attempts, mastery, revision, journal, downloads |
| localStorage (`cm:` prefix) | theme and small preferences |
| Cache Storage (`cm-` prefix) | app shell and downloaded content |

All project sites under one `github.io` account share one origin, hence the prefixes. A change of domain does not carry data across, so export must exist before any move.

Backup: one JSON file with format version, schema validation on import, preview before merge, never executable content.

## 5. Offline and updates

1. Build pages. 2. Build the Pagefind index. 3. Run Workbox over the output.

- Precache the shell only. Topics are cached when visited or downloaded; 3D, slides and imaging only on request.
- A topic download carries a manifest with sizes and is complete or absent.
- A new version waits for the user to accept it; database migrations run on start.
- Ask for persistent storage after the first download or note. Safari can delete script-written storage for sites unused for seven days; installed web apps are [exempt](https://web.dev/articles/storage-for-the-web).

## 6. Search

Index topics, concepts, sections, questions and references at build. Filters come from metadata. Private notes are searched separately on the device and never indexed at build. The index must be split per language and measured; if offline size becomes a problem, search downloads per subject.

## 7. Privacy and security

No accounts, analytics or third-party requests at runtime; fonts and libraries are self-hosted. Content Security Policy by `meta` tag, because GitHub Pages does not let the project set response headers (so `frame-ancestors` is unavailable). User text is rendered as text, never as HTML. Imports are validated. Source textbooks and notes are never committed to this public repository.

## 8. Accessibility

Target [WCAG 2.2](https://www.w3.org/TR/WCAG22/) level AA. Every diagram, chart, simulation and 3D view has a keyboard path and a text or table alternative.

## 9. Performance budgets (proposed, confirmed in Phase 2)

| Measure | Budget |
|---|---|
| Largest Contentful Paint, mid-range Android | 2.5 s or less |
| Interaction to Next Paint | 200 ms or less |
| Cumulative Layout Shift | 0.1 or less |
| JavaScript on a reading page, gzipped | 100 KB or less |
| Published site | Warn at 600 MB; Pages [limit is 1 GB](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) |

## 10. International conventions

SI units with conventional units shown where local practice needs them; anatomical terms following Terminologia Anatomica with common aliases; drugs by International Nonproprietary Name with regional brand aliases. Disease coding (for example ICD-11) and SNOMED CT are not adopted until their licence terms are checked.

## 11. CI and deployment

Pull request: install from lockfile → type check → unit and integration tests → content checks → build → index → service worker → end-to-end and accessibility smoke → licence and dependency audit. Deployment runs from `main` only; production needs manual approval.

## 12. Licensing

Allowed for shipped code and assets: MIT, ISC, BSD, Apache-2.0, CC0, CC BY with attribution. Build-time-only tools under MPL-2.0 or LGPL are subject to D-03. Share-alike and non-commercial assets are excluded unless approved.

For 3D anatomy, [BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html) is stated as CC BY 4.0 (adult male only; older copies carry share-alike terms). [Z-Anatomy](https://github.com/Z-Anatomy/Models-of-human-anatomy) is CC BY-SA 4.0 and excluded under this rule. Each file is checked before use.
