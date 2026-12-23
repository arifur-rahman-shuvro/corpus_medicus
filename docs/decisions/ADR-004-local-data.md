# ADR-004: IndexedDB behind one module, file backup

**Status:** Accepted · **Date:** 2026-12-23

## Context

Study records must survive updates and be movable.

## Decision

One versioned IndexedDB database behind a single module; JSON export and import.

## Consequences

Browsers can still evict data, so backup is prompted.

## Amendment, 2026-12-24 (Phase 5)

Dexie 4.4.7 was planned. With it, lesson pages downloaded about 105 KB of script, over the 100 KB budget. It was replaced by a small wrapper (`src/core/store/db.ts`); topic pages then measured about 76 KB. The app needs only keyed tables, atomic writes and versioned upgrades, which are covered by tests. Cost: that code is ours to maintain. Revisit if queries become complex.
