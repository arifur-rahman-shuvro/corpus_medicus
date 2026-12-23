# Testing and Release

**Task:** CM-108 · **Status:** Proposed (G1)

## Layers

| Layer | Tool | Covers |
|---|---|---|
| Static | TypeScript, Astro check | types, import boundaries |
| Unit | Vitest | engines, scoring, scheduling, utilities |
| Content | build checks | schemas, IDs, references, assets, licences |
| Integration | Vitest | registries, database, migrations, import/export |
| End to end | Playwright | journeys, offline, updates, sub-path links |
| Accessibility | axe plus manual | see design system |
| Visual | Playwright screenshots | shell at 360, 768, 1280 px |
| Performance | Lighthouse | budgets |
| Scientific | human review | content, visuals, simulations |

Engines: every rule and boundary tested; line coverage at least 90%. No blanket target elsewhere.

## Pull request gate

All automated layers that exist are green; documents updated; diff reviewed; the description lists what was not verified. A test is not skipped or weakened to pass.

## Severity

Critical: wrong medical content, data loss, privacy leak, app unusable. High: a main journey or accessibility barrier. Critical and high block release.

## Release

Version `MAJOR.MINOR.PATCH`; changelog; preview check; manual approval; deploy; smoke test (load, navigate, search, offline, update). Rollback: redeploy the previous tag; database upgrades must therefore keep old data readable or block downgrade with an export offer.
