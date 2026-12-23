# ADR-005: Pagefind, then Workbox as a post-build step

**Status:** Accepted · **Date:** 2026-12-23

## Context

A trial showed the Astro PWA plugin built the service worker before the search index existed.

## Decision

Run build, then Pagefind, then workbox-build. The app owns registration and the update prompt.

## Consequences

Slightly more code of our own. Offline behaviour needs end-to-end tests.
