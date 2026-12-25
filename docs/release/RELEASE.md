# Release and rollback

**Status:** prepared, not yet released. No release has been made.

## Before releasing

- The owner has decided to release.
- CI is green on `main`, and no critical or high issue is open.
- The changelog and version say what is being released. The first release should be 1.0.0.
- Stop the automatic preview from overwriting releases: remove the `push` trigger from `.github/workflows/preview.yml`. Until then every merge goes to the public address.

## Release

On github.com: the repository, **Actions**, **Release**, **Run workflow**, keep `main`, **Run workflow**. It tests, deploys, checks the live site and then tags the version.

## Roll back

Run **Release** again and enter the earlier tag. Saved data uses database version 1; a later change to it must keep older releases able to read it, or block going back and offer an export.

## Live checks

`tests/smoke/smoke.spec.ts`: load, navigate, search, offline. It runs after every deployment. The update prompt is tested locally in `tests/e2e/offline.spec.ts`, not on the live site.

## Address

`https://arifur-rahman-shuvro.github.io/corpus_medicus/`. Preview and release share it, because a repository has one GitHub Pages site. A separate domain is an open owner decision.
