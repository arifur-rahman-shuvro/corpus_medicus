# Changelog

## 0.24.0 — 2026-12-27

- First medical lesson: the action potential, with a membrane diagram, graphs, step-throughs, a timeline, 13 questions and flashcards, a model nerve experiment (Hodgkin–Huxley equations), an invented clinical case and concept links.
- Diagram numbers stay readable on wide pictures; reference lists have a full stop before the title.

## 0.23.0 — 2026-12-26

- New app shell: menu grouped by Learn, Practise, Retain, Explore and My space, collapsible on wide screens; top bar with Quick find (Ctrl or Command + K), theme switch and offline mark.
- Home greets and shows recent topics and weak concepts. The library can be searched and filtered by stage.
- Design system page at `/design/`. Audit, roadmap and idea backlog in `project/TRANSFORMATION.md`.

## 0.22.1 — 2026-12-26

- The app is now named Corpus Medicus. Saved data and old backups keep working.

## 0.22.0 — 2026-12-26

- New visual design: cards, a heading font, Lucide icons, a Home title band with two actions, coloured section tiles, clearer current-page marker.
- Answer choices are full-width tap rows. Revision Center and learning space are grouped into panels with number tiles.

## 0.21.0 — 2026-12-26

- Home offers to continue the last page you studied.
- Clinical cases are kept on the device and resume where you left them; the summary shows the best choice for each decision.
- Diagrams and atlas pictures have "Find the part".
- Short transitions, off when reduced motion is set.

## 0.20.0 — 2026-12-26

- Lesson pages: breadcrumb, key points, "On this page" contents, clinical pearl, mistake and warning boxes, "Check yourself" questions inside the text, and a side column on wide screens.
- Questions: clearer answer panel (verdict, score, key point, why each option).
- Icons in navigation and home cards, a brand mark on wider screens, subject colour accents.
- Removed leftover review wording; diagrams now show the picture before its controls.

## 0.19.0 — 2026-12-26

- Removed the review-status feature: no "In review" or "Reviewed" labels, no reviewer records. Content status is now draft, published, needs-update or retired.

## 0.18.0 — 2026-12-25

- Release preparation: manual Release workflow with rollback, live-site smoke test after each deployment, release notes, and current limits on the About page.

## 0.17.0 — 2026-12-25

- Security and licences: cleared all dependency advisories; added missing third-party notices; fixed a crash from a crafted backup file; said on the About page that sites at the same address share storage; new test that no page contacts another site.

## 0.16.0 — 2026-12-25

- Speed: pages no longer jump while loading (footer, download button, theme choice; Downloads moved to the end of Settings). New automated budgets for style size, first-visit size and layout shift.

## 0.15.0 — 2026-12-25

- Accessibility: focus is no longer hidden behind the bottom bar; move buttons for zoomed pictures and maps; large text no longer pushes pages sideways; larger links; page-wide accessibility tests; phone overflow tests corrected.

## 0.14.0 — 2026-12-25

- Radiology viewer: slice series, zoom, window width and level with presets, invert, side-by-side slices, findings and a drawn test object. New `studies` content records.

## 0.13.0 — 2026-12-25

- Subject Library: subjects by stage with topics, what comes first, progress and study path labels, and a made-up demo. The placeholder section page is removed.

## 0.12.0 — 2026-12-25

- Revision Center with due cards, explained suggestions and concept states; study path selection; a "Today" panel on Home; a made-up demo course.

## 0.11.0 — 2026-12-25

- Visual Learning Studio: guided steps beside a picture with layers, highlighted parts, play, private notes on parts and full screen, and a non-medical demo. Plate records accept `steps`.

## 0.10.0 — 2026-12-25

- Knowledge Graph: a concept map with a list of connections and their explanations, filters, one or two steps, "learn first" order, and a non-medical demo map. Adds Cytoscape.js (MIT).

## 0.9.0 — 2026-12-25

- Knowledge Arena: custom and timed tests with filters, three challenges, marks after each question or at the end, resume or abandon, and review of every answer.

## 0.8.0 — 2026-12-24

- Clinical Lab: case records with checks, step-by-step cases with feedback on every choice, skip and restart, and an invented non-medical demo case.

## 0.7.0 — 2026-12-24

- Science Lab: experiment files checked before publishing, lab pages, − and + buttons, usual ranges, mechanism text and a second non-medical demo.
- Results under 10 now show two decimals.

## 0.6.0 — 2026-12-24

- Visual Atlas, first step: plates with layers and parts, picture zoom and pan (buttons, pinch, drag, keyboard), a first 3D viewer loaded on request with a picture fallback, and a non-medical demo plate.
- Fixed: pressed buttons now look pressed.

## 0.5.0 — 2026-12-24

- Search with filters and spelling suggestions, working offline; your notes are searched on the device.
- Installable app: manifest, icons and service worker.
- Verified per-topic and per-subject downloads, update prompt, offline page and repair.

## 0.4.0 — 2026-12-24

- Bookmarks, notes, highlights, progress, history and journal, saved on the device.
- Answer history, mastery states with reasons and FSRS revision.
- Backup export, checked import (merge or replace) and delete-all.
- Script budget now measured per page in the browser.

## 0.3.0 — 2026-12-24

- Topic pages with citations, references and status notices.
- Diagrams, line graphs, timeline, step-through and comparison.
- 14 question formats with deterministic scoring and flashcards; question schema and checks.
- Simulation contract and panel; concept links.
- Non-medical tool demo at `/demo/`.
- Content Security Policy now generated by Astro with hashes for inline code.

## 0.2.0 — 2026-12-23

- Content schemas for subjects, concepts, topics, references, assets, relationships, curricula, outcomes, mappings and guidelines.
- Integrity checks that stop the build on broken content; overdue reviews warn.

## 0.1.0 — 2026-12-23

- Application shell: Astro, strict TypeScript, Node 24.
- Phone bottom bar and drawer, tablet rail, desktop sidebar.
- Light, dark and device themes.
- Placeholder-free empty pages for every section; no medical content.
- Unit, build-output, licence and browser checks; CI and preview deployment workflows.
