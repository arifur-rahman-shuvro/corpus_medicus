# Project Status

**Last updated:** 2026-12-27

## Implemented and tested

- Phase 2 application frame: navigation, themes, section pages that say they are not built, disclaimer and privacy page.
- Checks: unit, build output, licences, browser and accessibility tests; CI passed on pull request #3.
- Phase 3 content engine: schemas, integrity checks before every build, synthetic fixtures (33 unit and integration tests).
- Phase 4 learning engines: topic page with citations and status notices, diagrams, line graphs, timeline, step-through, comparison; all 14 question formats with scoring and flashcards; simulation contract and panel; concept links and prerequisite queries. 57 unit and integration tests (engines 100% line coverage); 127 browser tests passed, 2 skipped by design.
- Phase 5 personal learning: bookmarks, notes, highlights, progress, history, journal, answer history, mastery with reasons, FSRS revision, backup export and import, delete-all. 76 unit and integration tests; 134 browser tests passed, 4 skipped by design.
- Phase 6 search and offline: Pagefind search with filters and spelling suggestions, web app manifest and icons, service worker, per-topic and per-subject downloads, update prompt, offline page and repair. 85 unit and integration tests; 146 browser tests passed, 16 skipped by design (offline tests run at phone width only).
- Phase 7a Visual Atlas ([plan](../docs/product/VISUAL_ATLAS_PLAN.md)): plate records and checks, picture zoom and pan, first 3D viewer with picture fallback, demo plate (toy house). No medical plates.
- Phase 7b Science Lab ([plan](../docs/product/SCIENCE_LAB_PLAN.md)): experiment files with mechanism, test cases and direction checks, lab pages, value buttons, two non-medical demos. No medical experiments.
- Phase 7c Clinical Lab ([plan](../docs/product/CLINICAL_LAB_PLAN.md)): case records and checks, step-by-step player with per-choice feedback, one invented non-medical demo case. No medical cases.
- Phase 7d Knowledge Arena ([plan](../docs/product/KNOWLEDGE_ARENA_PLAN.md)): custom and timed tests, three challenges, resume and abandon, review of answers, demo questions. No medical questions.
- Knowledge Graph (Phase 7e): a concept map with a list of connections, filters and "learn first" order; tried with non-medical data. No medical connections yet.
- Visual Learning Studio (Phase 7f): guided steps beside a picture, layers, recall, private notes on parts and full screen; tried with a non-medical picture. No medical lessons yet.
- Revision Center, study path and Home "Today" panel (Phase 7g): suggestions with reasons; tried with a made-up course. No curriculum added yet.
- Subject Library (Phase 7h): subjects, topics, what comes first and study path labels; tried with made-up subjects. No medical subjects yet.
- Radiology viewer (Phase 7i): slices, windowing, comparison and findings; tried with a drawn test object. No medical pictures yet.
- Phase 7 exit check with WebGL off passed (see docs/testing/BASELINES.md); memory on a real phone not measured.
- Phase 8a: full retest and accessibility review done; see docs/testing/ACCESSIBILITY_REVIEW.md. No screen reader or real-device check yet.
- Phase 8b: every built page is within the size, speed and layout-shift budgets in a lab measurement (docs/testing/BASELINES.md). Real-phone speed and memory are not measured.
- Phase 8c: security, privacy, dependency and licence audit done (docs/testing/SECURITY_AUDIT.md); no critical or high issue known to be open.
- Phase 9 preparation: manual release workflow, live smoke test and release notes (docs/release/RELEASE.md). Not released.
- The review-status feature and CM-805 are removed (DEC-2026-12-26-001). Content has not been medically reviewed.
- Audit steps R1 to R3 (DEC-2026-12-26-002): clean-up, meaning colours, icons, lesson page with key points, contents, callouts, in-text questions and side column; clearer answer panel. 149 unit and integration tests; 474 browser tests passed, 90 skipped.
- Audit steps R5 and R6: "Continue" on Home, cases resume, best choice in the case summary, "Find the part", short transitions. A header search box was not added (Search is already in both navigations and keeps recent searches); hiding radiology findings until asked already existed. Page view transitions were tried and dropped because they raised browser errors. 149 unit and integration tests; 483 browser tests passed, 90 skipped.
- First medical lesson (0.24.0, DEC-2026-12-27-001): the action potential. Statements were checked against the cited articles by a separate AI check; no person with medical training has reviewed it. Bullets above that say "no medical ..." describe each phase when it was built.
- A non-medical tool demo at `/demo/` (not indexed, not listed as a subject).
- [Baselines](../docs/testing/BASELINES.md) measured locally.

## Deployment

The preview deploys from `main`: https://arifur-rahman-shuvro.github.io/corpus_medicus/. The owner confirmed the Phase 2 preview on 2026-12-23. The owner passed the Phase 4 preview on 2026-12-24. The owner passed Phase 5 on 2026-12-24. The owner passed Phase 6 on 2026-12-24 (gate G3, DEC-2026-12-24-003). The owner passed the Visual Atlas on 2026-12-24 (DEC-2026-12-24-004). The owner passed the Science Lab on 2026-12-24 (DEC-2026-12-24-005). The owner passed the Clinical Lab on 2026-12-24 (DEC-2026-12-24-006). The owner passed the Knowledge Arena on 2026-12-25 (DEC-2026-12-25-001). The owner passed the Knowledge Graph on 2026-12-25 (DEC-2026-12-25-002). The owner passed the Visual Learning Studio on 2026-12-25 (DEC-2026-12-25-003). The owner passed the Revision Center and Home panel on 2026-12-25 (DEC-2026-12-25-004). The owner passed the Subject Library on 2026-12-25 (DEC-2026-12-25-005). The owner passed the radiology viewer on 2026-12-25 (DEC-2026-12-25-006), closing Phase 7. The owner passed the Phase 8a fixes on 2026-12-25 (DEC-2026-12-25-007). The owner passed Phase 8b on 2026-12-25 (DEC-2026-12-25-008). Phase 8c awaits the owner's look.

## Not yet implemented or verified

- The other learning environments, the radiology viewer and tiled deep zoom.
- 3D speed and memory on a real phone.
- Safari and iPhone, Firefox, TalkBack and screen readers.
- Curriculum mappings and medical content.

## Gates

G0 and G1 passed. G2 passed (DEC-2026-12-24-001). Standing approval for G2 to G4 (DEC-2026-12-23-002). G5 applies to each topic plan.

## Rules for updating this file

Update only from verified repository state; separate implemented, tested, deployed and planned; include the date.

- Visual redesign (0.22.0, DEC-2026-12-26-003). Not tested on a real phone. The first lesson plan still awaits approval.

- Transformation started (DEC-2026-12-26-005): phases 0 to 2 done and phase 3 partly, 0.23.0. Plan and state: `project/TRANSFORMATION.md`.
