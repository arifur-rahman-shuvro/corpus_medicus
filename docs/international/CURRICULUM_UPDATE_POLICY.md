# Curriculum Update Policy

**Task:** CM-104 · **Status:** Proposed (G1)

1. Every registry record and verified mapping has a `reviewDue` date (default 12 months).
2. CI warns when a date passes. It does not change status automatically.
3. On a new official version: add a new registry record, keep the old one, mark it `superseded` with its successor.
4. Copy mappings to the new version as `draft`; each is rechecked before `verified`.
5. A learner on an old version is told and can choose to move.
6. Record the change in the changelog with the source and access date.

Nothing is overwritten or deleted.
