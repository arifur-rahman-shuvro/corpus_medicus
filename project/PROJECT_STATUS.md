# Project Status

**Last updated:** 2026-12-24

## Implemented and tested

- Phase 2 application frame: navigation, themes, section pages that say they are not built, disclaimer and privacy page.
- Checks: unit, build output, licences, browser and accessibility tests; CI passed on pull request #3.
- Phase 3 content engine: schemas, integrity checks before every build, synthetic fixtures (33 unit and integration tests).
- Phase 4 learning engines: topic page with citations and status notices, diagrams, line graphs, timeline, step-through, comparison; all 14 question formats with scoring and flashcards; simulation contract and panel; concept links and prerequisite queries. 57 unit and integration tests (engines 100% line coverage); 127 browser tests passed, 2 skipped by design.
- Phase 5 personal learning: bookmarks, notes, highlights, progress, history, journal, answer history, mastery with reasons, FSRS revision, backup export and import, delete-all. 76 unit and integration tests; 134 browser tests passed, 4 skipped by design.
- A non-medical tool demo at `/demo/` (not indexed, not listed as a subject).
- [Baselines](../docs/testing/BASELINES.md) measured locally.

## Deployment

The preview deploys from `main`: https://arifur-rahman-shuvro.github.io/corpus_medicus/. The owner confirmed the Phase 2 preview on 2026-12-23. The owner passed the Phase 4 preview on 2026-12-24. Phase 5 awaits the owner's check.

## Not yet implemented or verified

- Search, offline and install, learning environments.
- Phase 5 features on a real phone; Safari, Firefox, TalkBack and screen readers.
- Curriculum mappings and medical content. No medical reviewer is named (D-05).

## Gates

G0 and G1 passed. G2 passed (DEC-2026-12-24-001). Standing approval for G2 to G4 (DEC-2026-12-23-002). G5 applies to each topic plan.

## Rules for updating this file

Update only from verified repository state; separate implemented, tested, deployed and planned; include the date.
