# Study paths, Revision Center and Home dashboard (Phase 7g, CM-707)

Authorised by the owner on 2026-12-25 (APPROVAL_LOG DEC-2026-12-25-003).

## Screens

- `revision/`: due cards, suggestions with reasons, concept states and the study path.
- Home: a "Today" panel with the number of cards due and up to three suggestions.
- `demo/revision/`: the same with a made-up course.

## Suggestions

Rules from [ASSESSMENT_ENGINE](../architecture/ASSESSMENT_ENGINE.md) section 8, in order: due cards; weak concepts, each after any prerequisite not yet mastered; concepts needing revision; the next topic whose prerequisites are done; the last topic opened. A topic counts as done when marked "done" or when all its concepts are mastered. Each suggestion says why. "Not today" hides it until the next day. Nothing is locked.

## Study path

Country, system, institution, curriculum or exam, year and goals, saved on the device and included in backups. Only the curriculum changes anything: its mapped items come first among weak and revision items, the next topic is chosen from it, and other suggestions say "Not mapped". A curriculum that is not verified is labelled so.

## Not included

A placement test (ordinary questions already record attempts), and any use of the other path fields.

## Tests

Unit: every rule. Browser at 360, 768 and 1280 px: empty state, study path, dismissal, due card review, offline, accessibility.
