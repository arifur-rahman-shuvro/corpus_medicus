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

## Phase 8b, 2026-12-25

Lighthouse 13.9.1, mobile preset (simulated slow 4G, mid-range phone), desktop Chrome, local server that compresses text as GitHub Pages does. Not measured on a real phone or on the live site. SEO is 60–63 on demo and offline pages because they are deliberately not indexed.

| Page | Performance | Accessibility | Best practices | SEO | LCP s | CLS | TBT ms |
|---|---|---|---|---|---|---|---|
| home | 98 | 100 | 100 | 100 | 0.93 | 0.088 | 38 |
| about | 100 | 100 | 100 | 100 | 0.93 | 0.000 | 0 |
| arena | 100 | 100 | 100 | 100 | 0.92 | 0.000 | 0 |
| atlas | 100 | 100 | 100 | 100 | 0.93 | 0.000 | 0 |
| clinical-lab | 100 | 100 | 100 | 100 | 0.92 | 0.000 | 0 |
| demo | 100 | 100 | 100 | 60 | 0.91 | 0.000 | 0 |
| demo/arena | 100 | 100 | 100 | 60 | 1.74 | 0.000 | 47 |
| demo/atlas | 100 | 100 | 100 | 60 | 1.40 | 0.000 | 1 |
| demo/case | 100 | 100 | 100 | 60 | 0.91 | 0.000 | 9 |
| demo/graph | 100 | 100 | 100 | 60 | 0.92 | 0.000 | 1 |
| demo/imaging | 100 | 100 | 100 | 60 | 0.91 | 0.000 | 0 |
| demo/pendulum | 99 | 100 | 100 | 60 | 2.25 | 0.000 | 37 |
| demo/questions | 100 | 100 | 100 | 63 | 0.94 | 0.000 | 64 |
| demo/revision | 99 | 100 | 100 | 60 | 2.26 | 0.000 | 61 |
| demo/simulation | 99 | 100 | 100 | 60 | 2.10 | 0.000 | 16 |
| demo/studio | 100 | 100 | 100 | 60 | 0.93 | 0.040 | 4 |
| demo/subjects | 100 | 100 | 100 | 60 | 0.92 | 0.018 | 0 |
| demo/topic | 100 | 100 | 100 | 60 | 0.93 | 0.000 | 7 |
| graph | 100 | 100 | 100 | 100 | 0.91 | 0.000 | 0 |
| my-learning | 100 | 100 | 100 | 100 | 0.92 | 0.000 | 21 |
| offline | 100 | 100 | 100 | 60 | 0.92 | 0.000 | 0 |
| revision | 99 | 100 | 100 | 100 | 1.96 | 0.058 | 43 |
| science-lab | 100 | 100 | 100 | 100 | 0.93 | 0.000 | 0 |
| search | 100 | 100 | 100 | 100 | 0.93 | 0.000 | 57 |
| settings | 100 | 100 | 100 | 100 | 0.93 | 0.018 | 7 |
| studio | 100 | 100 | 100 | 100 | 0.93 | 0.000 | 4 |
| subjects | 100 | 100 | 100 | 100 | 0.94 | 0.000 | 0 |

Sizes from `tests/e2e/budget.spec.ts`, gzipped: script per page at most 82.2 KB (budget 100), style 3 KB (40), first visit including everything the service worker saves at most 354.3 KB (500). Layout shift on a slowed connection at most 0.085 (0.1). The 3D and map code is left out of the first visit and loads only when used.

Before the fixes, layout shift was over budget on Settings (0.46), both simulation demos (0.23), Revision (0.23), My learning (0.17) and the revision demo (0.16).
