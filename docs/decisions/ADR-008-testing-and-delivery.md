# ADR-008: Vitest, Playwright, axe; pull requests to main

**Status:** Accepted · **Date:** 2026-12-23

## Context

Offline, accessibility and scoring errors are easy to introduce and hard to see.

## Decision

CI runs type, unit, content, build, end-to-end, accessibility and licence checks. Production deployment needs manual approval.

## Consequences

Slower pipeline; browser tests need maintenance.
