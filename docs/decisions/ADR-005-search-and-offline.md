# ADR-005: Pagefind, then Workbox as a post-build step

**Status:** Accepted · **Date:** 2026-12-23

## Context

A trial showed the Astro PWA plugin built the service worker before the search index existed.

## Decision

Run build, then Pagefind, then workbox-build. The app owns registration and the update prompt.

## Consequences

Slightly more code of our own. Offline behaviour needs end-to-end tests.

## Note, 2026-12-24 (Phase 6)

Built as decided, using Workbox `generateSW` with an inlined runtime, so no Workbox library is loaded by pages. The Content Security Policy gained `'wasm-unsafe-eval'` for Pagefind.
