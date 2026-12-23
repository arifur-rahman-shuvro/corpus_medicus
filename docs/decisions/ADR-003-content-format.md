# ADR-003: MDX and data files checked with Zod

**Status:** Accepted · **Date:** 2026-12-23

## Context

Content must be reviewable, versioned and validated without a server.

## Decision

Topics are MDX; registries are YAML or JSON. Zod schemas and integrity checks fail the build on errors.

## Consequences

Editing needs a developer or agent. A schema change needs a migration script.
