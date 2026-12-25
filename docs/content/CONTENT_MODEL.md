# Content Model

**Task:** CM-103 · **Status:** Approved. Implemented in `src/core/content/` and checked by `scripts/check-content.ts`, which runs before every build. Questions (`src/core/content/questions.ts`) were added in Phase 4; simulation definitions are TypeScript modules following `src/engines/simulation.ts`, stored as `src/simulations/<name>.sim.ts`; clinical cases (`src/core/content/cases.ts`) are YAML records in `cases/`. Prose folders are named after their topic ID. MDX pages cite with `<Cite ref="ref.id" />`.

## 1. Files

```text
src/content/
  subjects/anatomy.yaml
  concepts/cardiac-cycle.yaml
  topics/<slug>/topic.yaml        metadata
  topics/<slug>/index.mdx         prose
  assessments/<slug>/*.yaml       questions
  references/<id>.yaml
  assets/<id>.yaml                records; files live in public/
  relationships/  curricula/  outcomes/  mappings/  guidelines/
```

## 2. IDs

Pattern `^[a-z]+\.[a-z0-9]+(-[a-z0-9]+)*$`. Prefixes: `subject`, `topic`, `concept`, `objective`, `ref`, `asset`, `q`, `sim`, `case`, `rel`, `curriculum`, `outcome`, `mapping`, `guideline`, `plate`, `study`.

- IDs are permanent. Titles may change; IDs do not.
- A retired record stays with `status: retired` and `replacedBy`.
- Objectives extend their topic: `objective.heart-01`.

## 3. Common fields

Subjects, concepts, topics and relationships carry all of these. References, assets, outcomes, curricula, mappings and guidelines carry `id` and `schemaVersion`, plus the fields their tables list.

| Field | Type | Rule |
|---|---|---|
| id | ID | unique across all content |
| schemaVersion | integer | current: 1 |
| version | integer | raised when meaning changes |
| status | enum | see section 5 |
| updated | date | ISO 8601 |

## 4. Records (additional fields; `?` is optional)

| Record | Fields |
|---|---|
| Subject | name, category (`preclinical`, `paraclinical`, `clinical`), description, relatedSubjectIds? |
| Study | title, description, subjectIds, modality, width, height, sliceAssetIds (1+), presets?, findings? (id, label, description, slice, cx, cy, r), referenceIds (1+ unless draft) |
| Topic | title, subjectIds (1+), difficulty (`beginner`, `intermediate`, `advanced`), prerequisiteIds?, conceptIds (1+), objectives (1+: id, text), sections (1+), referenceIds (1+ unless draft), assetIds?, review? |
| Concept | name, aliases?, definition, difficulty |
| Reference | type (`textbook`, `article`, `guideline`, `curriculum`, `website`, `dataset`), title, authors or organisation, year, edition?, url or doi or isbn, accessDate (required for online sources), locator? |
| Asset | path, format, kind, objectiveIds, priority (`essential`, `recommended`, `optional`), source, licence, attribution, alt, bytes, dimensions?, transparent?, variants?, usedBy, tool?, prompt?, lifecycle, validation? |
| Relationship, question, simulation, case | defined in their [engine specifications](../architecture/) |
| Curriculum records | defined in [mapping system](../international/CURRICULUM_MAPPING_SYSTEM.md) |

A subject's topic list is derived from each topic's `subjectIds`, so it cannot drift.

Sections come from this list, none mandatory: overview, objectives, prerequisites, foundations, explanation, structures, mechanisms, visuals, clinical, applied, assessment, high-yield, misconceptions, references, related. Disciplines add their own subsections.

## 5. Status

| Status | Meaning | Visible to learners |
|---|---|---|
| draft | being written | no |
| in-review | complete, not yet reviewed | yes, with a notice |
| reviewed | passed the [review policy](SCIENTIFIC_REVIEW_POLICY.md) | yes |
| needs-update | known to be outdated or wrong in part | yes, with a warning |
| retired | replaced | redirect only |

`reviewed` requires `review: {reviewer, role, date, version}`. Raising `version` without a new review returns the record to `in-review`.

## 6. Citations

Cite with `<Cite ref="ref.id" at="ch. 9" />`. Factual clinical and quantitative statements need one. A page or chapter locator is given only if someone has checked it.

## 7. Build failures

Duplicate or malformed ID; unknown ID; cycle in prerequisites; missing asset file or alt text; `reviewed` without a review block; published record without references; synthetic fixture in production content.

## 8. Fixtures

Test data uses the slug prefix `zz-test-`, lives only in `tests/fixtures/`, and contains no medical statements.
