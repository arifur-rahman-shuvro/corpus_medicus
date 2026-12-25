# Accessibility and Performance Baselines (Phase 2)

Measured 2026-12-23 on the build served locally, in desktop Chrome on Linux. Not measured on a real phone or on GitHub Pages.

| Measure (Home page) | Result |
|---|---|
| Lighthouse 13.9.1, mobile preset: performance, accessibility, best practices, SEO | 100, 100, 100, 100 |
| Largest Contentful Paint (simulated) | 0.9 s |
| Cumulative Layout Shift | 0 |
| Total Blocking Time | 0 ms |
| Transfer size | 12 KiB |
| JavaScript, gzip, whole site | 535 bytes |
| CSS, gzip, whole site | 1.6 KB |
| axe (WCAG A and AA rules), 13 pages, light and dark, 3 widths | no violations |

Automated tools find only part of accessibility problems. TalkBack, screen-reader and 200% zoom checks have not been done.

## Phase 5, 2026-12-24

Script downloaded per page, gzipped, measured by `tests/e2e/budget.spec.ts`: plain pages 0.5 KB, demo topic 76 KB, demo questions 75 KB, simulation 70 KB, learning space 78 KB. Budget 100 KB.

## Phase 6, 2026-12-24

Lighthouse 13.9.1, mobile profile, local server (not the live site):

| Page | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| Home | 100 | 100 | 100 | 100 | 0.9 s | 0 | 0 ms |
| Demo topic | 100 | 100 | 100 | 60 (not indexed on purpose) | 1.1 s | 0.054 | 0 ms |
| Search | 100 | 100 | 100 | 100 | 0.9 s | 0 | 0 ms |

Script per page, gzipped: plain pages 1 KB, demo topic 77.5 KB, search 32 KB. Search index 211 KB. Precache 70 files at most 705 KB.

## Phase 7 exit check: WebGL off (2026-12-25)

Whole browser suite run once in Chrome with 3D switched off: 332 passed, 34 skipped, 10 failed. All 10 failures are tests that need the 3D picture to draw (four Visual Atlas tests). The test that expects the 2D fallback passed, as did every other environment's journey. Memory use on a real phone has not been measured.
