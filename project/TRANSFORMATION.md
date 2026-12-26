# Product transformation

**Source:** owner's two directives of 2026-12-26 (master build directive; "think beyond the plan"). See DEC-2026-12-26-005.
**Fixed constraints:** static only, offline first, GitHub Pages, personal data stays in the browser, saved data is never cleared.

## Phase 0 audit (from the code at 0.22.1)

### 1. Architecture
Astro 7 static pages with React 19 islands, strict TypeScript, Zod content schemas, plain CSS with tokens, IndexedDB behind `src/core/store`, scoring and scheduling as pure functions in `src/engines`, Workbox service worker generated after the build, GitHub Actions deploy with a live smoke test.

### 2. Keep, improve, refactor, replace, remove

| System | Verdict | Why |
|---|---|---|
| Astro and React islands | KEEP | Reading pages ship almost no script |
| Assessment, mastery, scheduling (FSRS), recommendation engines | KEEP | Pure, unit-tested; rules are documented |
| IndexedDB tables and backup format | KEEP | No migration needed; ids must not change |
| Content schemas and integrity checks | IMPROVE | No chapter or subtopic level yet |
| Service worker and downloads | KEEP, IMPROVE | Update prompt is easy to miss |
| Application shell and navigation | REFACTOR (done, 0.23.0) | Flat list of destinations, no quick search |
| Home | IMPROVE (first pass, 0.23.0) | Little to resume from |
| Subject Library | IMPROVE (first pass, 0.23.0) | No narrowing |
| Topic reader | IMPROVE | No reading progress or side notes panel |
| Practice and exam screens | IMPROVE | No question navigator, flags, or filtered set builder |
| Atlas, Science Lab, Clinical Lab, Graph, Studio | IMPROVE | Tools work on demo data; no medical assets or content |
| Analytics | NEW | Only counts exist in the learning space |
| Folder layout (`components/<area>`, `engines`, `core`) | KEEP | Already separates logic from interface; moving files to `features/` adds risk and no user value |
| Component libraries (shadcn, Radix, Mantine) | NOT ADDED | Need Tailwind or more script; native elements cover the need so far |

### 3. Features and UX
Present and tested on demo data: topic pages, 14 question formats, timed tests, flashcards, spaced repetition, cases, simulations, image, radiology and 3D viewers, concept graph, visual lessons, search, notes, highlights, bookmarks, journal, backup, offline downloads.
Main gaps: **no medical content at all**; no analytics page; no exam navigator; no chapter level; demo and real areas look alike apart from a notice.

### 4. Technical debt
Large single stylesheet (`global.css`); page scripts and islands duplicate small helpers; `Today.tsx` and `Dashboard.tsx` hold both loading and layout.

### 5. Performance (local build, budget test, slowed network)
Script per page 2 to 84 KB gzip (budget 100), CSS 6 KB (40), first visit about 415 KB including background caching (500), layout shift at most 0.094 (0.1). Not measured: Lighthouse, field LCP and INP, real phone.

### 6. Accessibility
Automated axe checks, 320 px, 200% text, text spacing and keyboard walk on every built page. Not tested: screen reader, WAVE, Safari, Firefox.

### 7. Data and persistence
IndexedDB `corpus-medica.v1` (tables listed in `engines/backup.ts`), `localStorage` for theme and menu, Cache Storage for offline files. This release adds only the `cm:menu` preference.

### 8. PWA and offline
Precached shell, network-first lessons, per-topic and per-subject downloads, new version waits for "Update now". Reloading alone does not apply it.

### 9. Target structure
Home · Learn (Library, Atlas, Science Lab, Studio) · Practise (Arena, Clinical Lab) · Retain (Revision) · Explore (Search, Graph) · My space. Analytics joins when its page exists.

## Roadmap

| Phase | Scope | State |
|---|---|---|
| 0 | Audit | Done |
| 1 | Tokens, type, themes, icons, showcase at `/design/` | Done; component showcase covers the basics |
| 2 | Shell: grouped and collapsible menu, top bar, quick find, theme switch, offline mark | Done; right context panel only on topic pages |
| 3 | Home and Library | Partly: greeting, recent, weak concepts, library search and stage filter. No daily plan editor, subject progress or chapters |
| 4 | Topic reader: reading progress, contents, notes panel, related items | Next |
| 5 | Practice and exam: navigator, flags, set builder, results | Planned |
| 6 | Atlas, labs, cases, graph workspaces | Planned |
| 7 | Retention and personal space: calendar, saved questions | Planned |
| 8 | Analytics page from real attempts | Planned |
| 9 | Full quality pass | Planned |

## Innovation backlog

| Class | Idea | Problem and benefit | Effort | Cost |
|---|---|---|---|---|
| Essential | First medical lesson (plan awaits approval) | An empty product teaches nothing | High | Low |
| Essential | Clearer update prompt | Owner saw an old version after a release | Low | None |
| High value | "Why was I wrong" tags after a missed question (did not know, misread, mixed up) | Turns mistakes into a revision plan; stored locally | Medium | Low |
| High value | Mechanism path: tap a symptom and walk its causes step by step on the graph | Connects subjects | Medium | Medium, map code already lazy |
| High value | Confidence versus correctness view in analytics | Shows confident errors, already recorded | Low | Low |
| Optional | Exam countdown with daily question target | Planning aid | Low | Low |
| Optional | Sound effects | Little learning value | Low | Adds files |
