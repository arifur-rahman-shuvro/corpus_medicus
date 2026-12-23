# Assessment, Mastery and Revision

**Task:** CM-106 · **Status:** Proposed (G1). The numbers here are starting design choices, not validated measures of competence.

## 1. Question record

id, version, format, stem, media?, payload (options, pairs, order, regions), answer, explanation, optionExplanations, objectiveIds, conceptIds, difficulty, referenceIds, status.

## 2. Formats and scoring (score 0 to 1)

| Format | Scoring |
|---|---|
| mcq (true/false set) | fraction of statements correct |
| single-best-answer, clinical-vignette, graph-interpretation | 1 or 0 |
| multiple-response | (right picks − wrong picks) ÷ number of right options, not below 0 |
| image-identification | 1 or 0; alternative: choose from a list |
| anatomy-labelling, matching, drag-and-drop | fraction placed correctly |
| fill-blank | fraction of blanks; accepted answers listed, case and spacing ignored |
| pathway-ordering | fraction of adjacent pairs in correct order |
| short-answer, viva | model answer shown; learner self-rates 0, 0.5 or 1 |
| flashcard | learner rates again, hard, good, easy |

Self-rated results are stored as such and never presented as marked by the app. Drag formats always have a keyboard and tap alternative.

A vignette may group several questions. Feedback shows the answer, why, why others are wrong, the concept tested, prerequisites and what to revise.

## 3. Tests

Filters: subject, topic, difficulty, format, count, time limit, previously wrong, weak concepts, mixed. A seeded shuffle makes a test reproducible. An interrupted timed test can be resumed or abandoned.

## 4. Attempt

questionId, questionVersion, score, selfRated, confidence? (low, medium, high), seconds, mode, timestamp.

## 5. Mastery per concept

Use the last 10 attempts, at most one per question per day, weighted by recency: weight = 0.5^(age in days ÷ 30) × difficulty (1, 1.25, 1.5). Self-rated answers count half. Estimate = weighted mean score.

| State | Rule, checked in order |
|---|---|
| not started | no attempts |
| learning | fewer than 3 distinct questions |
| weak | estimate below 0.6 |
| needs revision | a card is overdue by more than 7 days, or no attempt for 60 days |
| mastered | estimate 0.85 or higher, correct on 2 or more separate days, no high-confidence error in the last 3 |
| learning | otherwise |

The interface shows the reason, for example "weak: 2 of 5 recent answers correct". One test cannot produce "mastered".

## 6. Scheduling

FSRS through ts-fsrs, desired retention 0.90 (user setting 0.80 to 0.95). Cards are flashcards and questions the learner has missed or added. Mapping for scored questions: below 0.5 again; below 1 hard; 1 good; 1 with high confidence easy. Library and parameter versions are stored with each review.

## 7. Tests required

Each scoring rule including empty and invalid answers; every mastery row and boundary; scheduling with a fixed clock.

## 8. Recommendations (adaptive learning)

Local, rule-based and explained. Order: (1) overdue cards; (2) weak concepts, preceded by any unmastered prerequisite; (3) needs revision; (4) the next pathway topic whose prerequisites are met; (5) continue the last topic. An optional placement test creates ordinary attempts. Each suggestion says why and can be dismissed. Nothing is locked.
