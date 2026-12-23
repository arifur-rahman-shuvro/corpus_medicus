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
