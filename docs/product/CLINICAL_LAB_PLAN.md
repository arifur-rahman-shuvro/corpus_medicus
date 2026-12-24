# Clinical Lab: first build (Phase 7c, CM-703)

Authorised by the owner on 2026-12-24 (APPROVAL_LOG DEC-2026-12-24-005). Follows [CLINICAL_CASE_STANDARDS.md](../content/CLINICAL_CASE_STANDARDS.md).

## Screens

- `clinical-lab/`: published cases, or an honest empty state with a link to the demo.
- `clinical-lab/<name>/`: one case.
- `demo/case/`: an invented, non-medical fault-finding case (a bicycle that is hard to pedal).

## A case

A YAML record in `src/content/cases/`, ID `case.<name>`: title and summary that do not give away the answer, `fictional: true`, difficulty, subject, concept, objective and reference IDs, an uncertainty statement and ordered steps.

A step has a kind from the case standard, information to reveal, and at most one decision (one or several correct choices). Every choice has its own feedback. A `management` step needs a jurisdiction and a date.

## On screen

One step at a time. Answer and check, or skip: nothing blocks the next step. Choices never change the facts. A skipped decision closes when the next step opens, and shows its answers, so later facts cannot be used to score it. The end shows each decision's score and what is uncertain, and allows a restart.

Scores use the multiple-response and single-best-answer rules of the assessment engine.

## Offline and search

Each case can be downloaded. Search indexes only the title and summary, so results do not reveal the answer.

## Not included

Answers and position are not saved: a reload restarts the case, and case scores do not feed mastery or revision. No bookmarks or notes on case pages. No images inside a case. No medical cases.

## Tests

Unit: scoring and record rules. Browser at 360, 768 and 1280 px: full journey, skipping, restart, search spoiling, offline use, accessibility.
