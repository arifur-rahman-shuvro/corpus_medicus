# Subject Library (Phase 7h, CM-708)

Added to the roadmap with the owner's approval on 2026-12-25 (APPROVAL_LOG DEC-2026-12-25-004).

## Screens

- `subjects/`: published subjects grouped as preclinical, paraclinical and clinical, or an honest empty state.
- `demo/subjects/`: the same with made-up subjects.

## What it shows

Each subject with its description, related subjects and topics. Each topic with its difficulty, the topics to do first, the learner's progress mark and, when a study path is chosen, "not mapped". Nothing is hidden or locked. The list is part of the page, so it can be read without JavaScript; marks are added once read from the device.

## Not included

A page for each subject, sorting and filtering (Search has filters).

## Tests

Unit: grouping and drafts. Browser at 360, 768 and 1280 px: empty state, list, study path labels, no JavaScript, offline, accessibility.
