# Security, privacy, dependency and licence audit (CM-804)

Date: 2026-12-25. A review by Claude of the code, the built site and the lock file. It is not an independent penetration test, and nothing was tested on the live site.

## Result

No critical or high issue is known to be open.

## Dependencies

Before: `npm audit` reported 10 advisories (8 moderate, 2 high), all in packages used only while building. After: 0.

| Chain | Problem | Fix |
|---|---|---|
| astro → svgo → css-select, css-what, domutils | slow or crashing parsing of hostile documents (high: domutils) | `overrides` in package.json: css-select 7.0.0, css-what 8.1.0, domutils 4.1.2 |
| workbox-build → glob → minimatch | denial of service with hostile patterns | `overrides`: glob 15.0.12 |

The overrides go beyond the versions svgo and workbox-build ask for. The build and tests pass with them. Remove each when its parent package catches up. CI now fails on any moderate or worse advisory.

## Content security policy and requests

| Checked | Finding |
|---|---|
| Policy on every page | `default-src 'self'`, no `unsafe-inline` or `unsafe-eval` for script, hashes for inline code. `wasm-unsafe-eval` is needed by search. Enforced by `check:dist` |
| Outgoing requests | Every page loaded in a browser: none left the site, no cookies. Now a test (`tests/e2e/privacy.spec.ts`) |
| Unsafe HTML or code | No `innerHTML`, `dangerouslySetInnerHTML`, `eval` or `new Function` in the source |
| Secrets | A pattern search of the files and git history found none |
| Workflows | Read-only by default; only the deploy job can write to Pages |

## Stored data, import and export

Data stays in IndexedDB; theme choice in localStorage. An imported file is size-limited, checked field by field and written in one transaction, and its text is shown as text.

| Finding | Severity | State |
|---|---|---|
| A crafted backup using words such as `constructor` as a page name could crash the learning space | Low | Fixed, with a test |
| Damaged saved search history could break the recent-searches list | Low | Fixed |

## Licences

`check:licences` passes for every package in the lock file. Packages found in the built scripts were compared with the notices: `@astrojs/react`, the Vite preload helper and the Rolldown runtime helper were missing and are now listed. Pictures and the 3D model in `public/` are made by this project's own scripts or are its own drawings.

## Accepted limits

| Limit | Severity | Why, and what would change it |
|---|---|---|
| All sites under `arifur-rahman-shuvro.github.io` share one origin, so another project published there could read this app's saved data | Medium | Publish only trusted code there. A separate domain would remove it; that is an owner decision |
| GitHub Pages cannot send security headers, so the site cannot forbid being framed by another page | Low | No accounts or payments. Needs different hosting |
| Backup files are not encrypted and include settings and recent searches | Low | Stated to the learner for encryption |
| GitHub Actions are pinned to version tags, not commits | Low | Official GitHub actions only |
| The repository has no licence file, so others have no stated right to reuse the code | Not a security issue | Owner decision |
