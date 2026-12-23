# Phase 0 Audit Report

**Date:** 2026-12-23 · **Audited commit:** `097eca8` on `main` · **Scope:** repository, documentation, owner specifications, technology feasibility.

## 1. Summary

The repository contains governance and planning documents and no application. The static, offline-first design is feasible. The main gaps are specifications, a named medical reviewer, and owner decisions on licences and preview deployment.

## 2. Repository facts

| Item | Finding |
|---|---|
| Tracked files | 14, all Markdown |
| Application code, dependencies, tests, assets | None |
| Branches | `main` only, before this audit branch |
| Visibility | Public |
| GitHub Pages | Not enabled |
| `.github/`, `.claude/` | Listed in `README.md` but do not exist |
| `LICENSE`, `THIRD_PARTY_NOTICES.md`, `CHANGELOG.md` | Absent |
| Technical debt | None in code; documentation gaps below |

## 3. Sources reviewed

All 14 repository files and five owner-supplied specifications that are **not stored in the repository**: Master Build Plan v2.0, Full Product Build Plan v1.0 (PDF, 23 December 2026), International Curriculum Requirements, Universal Topic Development Prompt, Approved Resource Directory v1.0. Their requirements are captured in [REQUIREMENTS_TRACEABILITY.md](REQUIREMENTS_TRACEABILITY.md).

This breaks the rule in `AGENTS.md` that the repository is the durable project memory. See decision D-07.

## 4. Conflicts and resolutions proposed

| # | Conflict | Proposed resolution |
|---|---|---|
| 1 | Repository draft roadmap puts search in Phase 7; both build plans pair it with offline earlier | Search and offline together in Phase 6 |
| 2 | Foundation "done" requires Pages to work; deployment is Phase 9 | Preview deployment in Phase 2 (D-02) |
| 3 | `README.md` lists a `data/` folder; build plan v1.0 puts registries in `src/content/` | Use `src/content/` |
| 4 | Master Plan names three validation topics; v1.0 omits them | Keep them, in Phase 10 |
| 5 | Resource directory allows permissive licences; some build tools are MPL-2.0 or LGPL | Allow as build-time tools only (D-03) |

## 5. Missing specifications

| Gap | Task |
|---|---|
| Field-level content schemas and ID rules | CM-103 |
| Six international documents | CM-104 |
| Asset licence allow-list and notices file | CM-105 |
| Question formats, scoring and partial credit | CM-106 |
| Mastery formula and state thresholds | CM-106, CM-107 |
| Simulation validation method and tolerances | CM-106 |
| Backup file format and migration policy | CM-107 |
| Numeric performance budgets and supported browsers | CM-108 |
| Who reviews medical content, and what counts as evidence | CM-109 |
| Correction and takedown process for reported errors | CM-109 |
| Medical disclaimer wording | CM-101 |
| Content and code licence | D-04 |

## 6. Technology trial

A disposable project outside the repository, holding one synthetic page. Nothing from it is committed.

| Check | Result |
|---|---|
| Core packages install together | Passed |
| `@vite-pwa/astro` 2.0.5 with the old default import | Failed: version 2 uses a named export |
| Same plugin, search index | It wrote the service worker before Pagefind ran, so the index was not precached |
| Pagefind, then `workbox-build` as a separate step, pages offline | Passed in Chrome |
| Offline search | Failed until the `ts` query parameter was ignored by the service worker, then passed |
| `npm audit` | 6 advisories (4 moderate, 2 high), traced for `domutils` to Astro's SVG optimiser, a build-time tool. Recheck in Phase 2 |
| Licences of installed packages | Mostly MIT, ISC, Apache, BSD. MPL-2.0: `lightningcss`, `axe-core`. LGPL: optional `sharp` image libraries. BlueOak: three small packages |

The trial used Chrome on Linux, one page, and the workspace's Node 22.24. It does not show behaviour on Android, iOS, a large index, or Node 24.

## 7. Not verified

- Any behaviour on a real phone or in Safari or Firefox.
- Full curriculum documents. Only publication pages and search results were checked; no mapping is verified.
- Reuse terms of curriculum, examination and terminology publications.
- Licences of individual images, models or datasets.
- The GitHub Pages settings screen (not reachable from this workspace).
