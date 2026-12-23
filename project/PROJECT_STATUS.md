# Project Status

**Last updated:** 2026-12-23

## Implemented and tested

- Phase 2 application frame: navigation, themes, section pages that say they are not built, disclaimer and privacy page.
- Checks: unit, build output, licences, browser and accessibility tests; CI passed on pull request #3.
- Phase 3 content engine: schemas, integrity checks before every build, synthetic fixtures (33 unit and integration tests).
- [Baselines](../docs/testing/BASELINES.md) measured locally.

## Deployment

The preview workflow succeeded on `main` on 2026-12-23: https://arifur-rahman-shuvro.github.io/corpus_medicus/. The address has not been opened from the development workspace (its network blocks it); the owner has not yet confirmed it on a phone.

## Not yet implemented or verified

- Learning engines, local study records, search, offline and install, learning environments.
- Real phones, Safari, Firefox, TalkBack and screen readers.
- Curriculum mappings and medical content. No medical reviewer is named (D-05).

## Gates

G0 and G1 passed. Standing approval for G2 to G4 (DEC-2026-12-23-002). G5 applies to each topic plan.

## Rules for updating this file

Update only from verified repository state; separate implemented, tested, deployed and planned; include the date.
