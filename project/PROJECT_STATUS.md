# Project Status

**Last updated:** 2026-12-24

## Implemented and tested

- Phase 2 application frame: navigation, themes, section pages that say they are not built, disclaimer and privacy page.
- Checks: unit, build output, licences, browser and accessibility tests; CI passed on pull request #3.
- Phase 3 content engine: schemas, integrity checks before every build, synthetic fixtures (33 unit and integration tests).
- Phase 4 learning engines: topic page with citations and status notices, diagrams, line graphs, timeline, step-through, comparison; all 14 question formats with scoring and flashcards; simulation contract and panel; concept links and prerequisite queries. 57 unit and integration tests (engines 100% line coverage); 127 browser tests passed, 2 skipped by design.
- A non-medical tool demo at `/demo/` (not indexed, not listed as a subject).
- [Baselines](../docs/testing/BASELINES.md) measured locally.

## Deployment

The preview deploys from `main`: https://arifur-rahman-shuvro.github.io/corpus_medicus/. The owner confirmed the Phase 2 preview on 2026-12-23. The Phase 4 demo awaits the owner's check.

## Not yet implemented or verified

- Local study records, search, offline and install, learning environments.
- Phase 4 tools on a real phone; Safari, Firefox, TalkBack and screen readers.
- Curriculum mappings and medical content. No medical reviewer is named (D-05).

## Gates

G0 and G1 passed. G2 preview published for owner review. Standing approval for G2 to G4 (DEC-2026-12-23-002). G5 applies to each topic plan.

## Rules for updating this file

Update only from verified repository state; separate implemented, tested, deployed and planned; include the date.
