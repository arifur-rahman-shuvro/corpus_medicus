# ADR-002: Astro, React islands, TypeScript 6, Node 24

**Status:** Accepted · **Date:** 2026-12-23

## Context

Mid-range phones need little JavaScript; some screens need rich interaction.

## Decision

Astro static output with React only for interactive parts (added in Phase 4; Astro generates the Content Security Policy, hashing the inline scripts islands need). TypeScript strict mode on 6.x until the Astro checker accepts 7. Node 24.

## Consequences

Two component styles to maintain. Versions are pinned and updated by pull request.
