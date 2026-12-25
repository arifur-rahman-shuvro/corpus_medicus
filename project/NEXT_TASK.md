# Next Task

**Task:** Phase 8c, security, privacy, dependency and licence audit (CM-804).
**Status:** Ready once the owner has tried the Phase 8b build. Covered by the standing approval (DEC-2026-12-23-002).
**Prerequisites:** `docs/testing/PHASE_8_PLAN.md`, the security and privacy rules in `docs/architecture/`, ADR-007 (licensing), `THIRD_PARTY_NOTICES.md`.

## Acceptance criteria

- `npm audit` results listed and each advisory fixed or explained.
- Content security policy, stored data, import/export and outgoing requests reviewed, with findings recorded.
- Shipped dependency and asset licences checked against the notices.
- No critical or high issue left open.

## Still open

Phone check of speed and memory, TalkBack and largest font (owner). Medical reviewer (D-05), which blocks CM-805.
