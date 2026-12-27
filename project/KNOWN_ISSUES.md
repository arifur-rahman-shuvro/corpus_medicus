# Known Issues and Open Risks

Likelihood and impact: H, M, L.

| ID | Issue / Risk | L | I | Mitigation | Status | Owner decision |
|---|---|:-:|:-:|---|---|---|
| R-001 | Stack not yet approved | M | H | [Comparison](../docs/architecture/TECHNOLOGY_DECISIONS.md) and trial | Open | Yes (D-01) |
| R-002 | Curriculum versions change; process undefined | H | H | Versioned mappings, review dates (CM-104) | Open | No |
| R-003 | Asset licensing and scientific validation have no workflow | M | H | CM-105, CM-109 | Open | No |
| R-004 | Browsers can evict data; behaviour untested on phones | M | H | Persistence request, export, Phase 6 tests | Open | No |
| R-005 | Scope is very large | H | H | Phase gates, milestones, topics in parts | Open | No |
| R-006 | Wrong medical content or AI-generated visuals | M | H | Sources, editable diagrams, owner check | Open | No |
| R-007 | No medical reviewer; pages show no review status | H | H | Sources on each lesson, owner check, general disclaimer | Accepted | No (DEC-2026-12-26-001) |
| R-008 | Specifications exist only outside the repository | M | M | Traceability summary | Mitigated | Yes (D-07) |
| R-009 | Copyrighted material committed to the public repository | M | H | Sources never committed; review each diff | Open | No |
| R-010 | 3D and imaging exceed phone or hosting limits | M | M | Budgets, on-demand loading, fallbacks | Open | No |
| R-011 | Offline plugin and search order incompatibility | H | M | Post-build Workbox step (confirmed in trial) | Mitigated | No |
| R-012 | Dependency advisories in build tooling (7 in Phase 4: 5 moderate, 2 high, through Astro's SVG optimiser; not sent to browsers); CI fails only on critical | M | L | Audit in CI; recheck in Phase 2 | Open | No |
| R-013 | Very new major versions (Astro 7, Vite 8, Vitest 5) | M | M | Pin versions, update by pull request | Open | No |
| R-014 | Shared `github.io` origin; data lost on domain change | M | H | Name prefixes, export, choose domain early | Open | Yes (D-06) |
| R-015 | `astro preview` detaches in agent environments, breaking test runners | M | L | `scripts/serve-dist.mjs` | Mitigated | No |

## Issue template

- **ID:**
- **Description:**
- **Evidence:**
- **Impact:**
- **Likelihood:**
- **Mitigation:**
- **Status:** Open / Investigating / Mitigated / Accepted / Closed
- **Owner decision required:** Yes / No

## Limits after Phase 6 (2026-12-24)

- Install and offline use are tested in desktop Chrome with automated tests only; not on a physical Android phone or any iPhone.
- Storage-full is tested with a stand-in cache, not a full device.
- The curriculum search filter has been built with test data only; no real mappings exist.
- Resolved in Phase 8c: the 10 build-tool advisories. They rely on `overrides` in package.json.

## Limits after Phase 7a (2026-12-24)

- 3D was tested in desktop Chrome, at phone sizes, not on a physical phone; speed and memory there are unknown.
- The 3D code is about 250 KB gzip, fetched only on request.
- 3D models may not use textures or compression (security policy and loader).
- Part markers in 3D are chosen from the list or by tapping the model; the model shows no numbers.
- The 3D view has been tried with one small model (under 10 KB), not one near the 1.5 MB budget.
- Pressed buttons were not visibly marked before this step (a style rule was overridden); fixed for all pages.

## Limits after Phase 7b (2026-12-24)

- No animation, saved runs or curve comparison.
- Each experiment download includes the small code files of all experiments.
- Slider and button use checked in desktop Chrome at phone size, not on a physical phone.

## Limits after Phase 7c (2026-12-24)

- A case resumes on the same device; its scores do not feed mastery or revision.
- No bookmarks, notes or images inside cases.
- Case data is in the page, so a learner who reads the page source can see the answers.

## Limits after Phase 7d (2026-12-24)

- Past test results are not kept; they are gone after leaving the page.
- A test's clock stops while the app is closed, so a timed test is not exam-proof.
- Closing the app within a moment of an action can lose that last step.
- Only one unfinished test is kept per arena.
- Topic and subject filters have been tried with demo and test data only.

## Limits after Phase 7e (2026-12-25)

- The map shows at most 30 items at once, at most two steps from the start.
- Tapping items on the map is for sight and touch; keyboard and screen reader users use the list, which does the same.
- The map does not zoom with a pinch; use the Zoom buttons.
- The map code is about 136 KB gzip, fetched only when the map is opened; its size is not checked automatically.
- Swiping on the map moves the map, not the page; scroll the page from outside it.

## Limits after Phase 7f (2026-12-25)

- The studio cannot compare two pictures or draw on one; before and after means switching layers.
- Full screen is not offered where the browser cannot do it, as on iPhone.
- A step's text may name parts even in recall mode.
- A note is tied to the part's ID; renaming the part in a record would separate the note from it.

## Limits after Phase 7g (2026-12-25)

- (Resolved in Phase 7h) The Subject Library page was a placeholder.
- Only the curriculum choice in the study path changes suggestions.
- No curriculum or medical topic exists, so real suggestions stay empty apart from due demo cards.
- Home now loads about 76 KB of script (budget 100 KB) for the Today panel.

## Limits after Phase 7i (2026-12-25)

- The radiology viewer reads 8-bit PNG, WebP and JPEG only, not DICOM; its numbers are not Hounsfield units.
- Image zoom goes to 8 times; there is no tiled deep zoom for very large pictures.
- The content check cannot tell whether a picture identifies a patient; a person must.
- Memory use on a real phone has not been measured.

## Limits after Phase 8a (2026-12-25)

- No screen reader or real-phone accessibility check has been done.
- Bottom bar labels do not grow to 200% with very large text.

## Limits after Phase 8b (2026-12-25)

- Speed figures are simulated on a desktop computer. Nothing has been timed on a real phone or on the live site.
- Memory use on a real phone has not been measured; the 3D atlas and the concept map are the heaviest parts.
- Interaction to Next Paint is a field measure and has not been measured.
- The home and revision pages still move a little (layout shift up to 0.09 on a slow connection, budget 0.1) while saved progress loads.

## Limits after Phase 8c (2026-12-25)

- Other sites under the same github.io address share this app's browser storage.
- The site cannot forbid being framed by another page on GitHub Pages.
- No independent security test has been done.

## Action potential lesson (2026-12-27)

- Not reviewed by a person with medical training. Source checks used extracts of the articles, not full-text reading.
- The experiment models a squid axon, not a human nerve.
- No licence was confirmed for several cited articles; only facts are used, in new wording.
