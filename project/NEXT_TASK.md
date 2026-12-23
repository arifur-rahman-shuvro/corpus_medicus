# Next Task

**Task:** Phase 5 — personal learning (CM-501 to CM-506).
**Status:** Ready. Covered by the standing approval (DEC-2026-12-23-002).
**Prerequisites:** Phase 4 merged; read `docs/architecture/LOCAL_DATA.md` and `ASSESSMENT_ENGINE.md` sections 5 and 6.

## Scope

Versioned IndexedDB schema and migrations; notes, bookmarks, highlights, history, journal and preferences; progress and answer history from the Phase 4 engines; mastery states with visible reasons; spaced repetition with ts-fsrs; export, validated import, safe deletion and storage usage. No accounts, sync or server.

## Acceptance criteria

- Export then import on a clean browser restores all records.
- Migration, corrupt-import and round-trip tests pass.
- No personal data leaves the device (network log).
- Budgets still pass. JavaScript is at 76 KB of 100 KB for the whole site, so measure per page before adding libraries.

## Still open

Owner tries `/demo/` on an Android phone. Medical reviewer (D-05).
