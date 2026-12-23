# Local Data and Backup

**Task:** CM-107 · **Status:** Proposed (G1)

## Database `corpus-medica.v1` (Dexie)

| Table | Key | Holds |
|---|---|---|
| notes | uuid | targetId, text, updated |
| bookmarks | targetId | created |
| highlights | uuid | targetId, quoted text, context, colour |
| progress | targetId | state, last visit |
| history | auto | targetId, time (kept 180 days) |
| attempts | uuid | see assessment engine |
| mastery | conceptId | state, estimate, reason (rebuildable) |
| cards | cardId | schedule state |
| reviews | uuid | cardId, rating, time, algorithm version |
| journal | uuid | date, text |
| downloads | scopeId | version, bytes, state |
| settings | key | pathway, study settings, daily goals, last 20 searches (clearable) |

localStorage, prefix `cm:`, holds only theme and layout choices.

A highlight whose text can no longer be found is kept and listed as "moved", not deleted.

## Migrations

Each schema change raises the version and ships an upgrade function, tested from every earlier version with sample data. A failed upgrade leaves old data untouched and offers export.

## Backup file

`corpus-medica-backup-YYYY-MM-DD.json`: `{format: "corpus-medica-backup", formatVersion, appVersion, created, data, counts}`. Downloads and caches are not included.

Import: size limit 50 MB, schema check, preview of counts, then **merge** (newer record wins by `updated`; attempts and reviews are combined by uuid) or **replace** (after an automatic export). The write is one transaction. Unknown IDs are kept. Imported text is never run or rendered as HTML.

## Safety

Request persistent storage after the first note or download. Remind about backup after 30 days with new data. Delete-all needs a typed confirmation and offers export first. Never promise permanent storage.
