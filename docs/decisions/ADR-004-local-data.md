# ADR-004: Dexie over IndexedDB, file backup

**Status:** Accepted · **Date:** 2026-12-23

## Context

Study records must survive updates and be movable.

## Decision

One versioned IndexedDB database behind a single module; JSON export and import.

## Consequences

Browsers can still evict data, so backup is prompted.
