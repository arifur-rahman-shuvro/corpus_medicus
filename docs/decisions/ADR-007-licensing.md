# ADR-007: Permissive licences; rights reserved for own work

**Status:** Accepted · **Date:** 2026-12-23

## Context

The repository is public and assets come from many sources.

## Decision

Ship only MIT, ISC, BSD, Apache-2.0, CC0 and CC BY material. MPL-2.0 and LGPL tools may run at build time only. BlueOak-1.0.0, 0BSD, MIT-0 and Python-2.0 are also accepted as permissive (added in Phase 2). No share-alike or non-commercial assets. No open licence on the project's own work for now.

## Consequences

Some good 3D sources are excluded. CI checks dependency licences.

## Amendment 2026-12-26

Self-hosted `@fontsource` font files may use the SIL Open Font License 1.1, so that a free heading font can ship (DEC-2026-12-26-003). The licence text is published in the third-party notices.
