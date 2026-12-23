# Curriculum Mapping System

**Task:** CM-104 · **Status:** Proposed (G1)

## Model

Framework → outcome (the publisher's own unit) → mapping → concept, topic or objective. Many-to-many. Content never references a curriculum.

## Outcome

id, curriculumId, sourceCode?, paraphrase, parentId?, level or year?.

## Mapping

| Field | Values |
|---|---|
| curriculumId, curriculumVersion | required |
| outcomeId, targetId | required |
| coverage | full, partial |
| depth | recognise, explain, apply, unknown |
| priority | core, supporting, unknown |
| sequence | integer, optional |
| assessmentRelevance | stated, not-stated |
| evidence | source and locator |
| rationale | one or two sentences |
| status | draft, in-review, verified, needs-update, superseded |
| reviewer, verifiedOn, reviewDue | required when verified |

`depth` and `priority` stay `unknown` unless the official source states them. `verified` needs an official source and a named person.

## Learner pathway

Stored on the device: country, system, institution, curriculum or exam, year, goals. It changes order, emphasis, suggested assessments and revision priority. It never removes content: everything stays browsable and searchable, and a topic outside the pathway is labelled "not mapped", not "not needed".

## Questions

Questions inherit mappings from their objectives. An exam-specific question format is declared on the question, not by copying content.
