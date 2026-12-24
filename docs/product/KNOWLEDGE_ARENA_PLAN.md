# Knowledge Arena: first build (Phase 7d, CM-704)

Authorised by the owner on 2026-12-24 (APPROVAL_LOG DEC-2026-12-24-006). Follows [ASSESSMENT_ENGINE.md](../architecture/ASSESSMENT_ENGINE.md) section 3.

## Screens

- `arena/`: tests made from published questions, or an honest empty state.
- `demo/arena/`: the same with the non-medical demo questions.

## Building a test

Filters: subject, topic, difficulty, format, and which questions (all, previously wrong, weak concepts). Then number of questions, time limit (none, 1, 5, 10, 20 or 30 minutes) and when feedback appears (after each question, or at the end). A timed test always shows feedback at the end. The mix is seeded, and the test number is shown so it can be explained and repeated.

Specialised challenges in this step are presets: quick five, against the clock, my mistakes.

## Taking it

One question at a time, back and forward, time left shown. Answers are final once checked. Unanswered questions score 0. An unfinished test is kept on the device and can be resumed or abandoned; its clock stops while the app is closed.

## Results

Score, how many were self-rated, and every question with its answer and explanation. "Take this test again" repeats the same questions. Each checked answer is saved as an attempt, so it feeds mastery and revision, even if the test is abandoned.

## Not included

A history of past test results (results are gone after leaving the page), negative marking, leaderboards or anything shared between people. No medical questions.

## Tests

Unit: selection, seeding and scoring. Browser at 360, 768 and 1280 px: both feedback modes, time-up, resume, abandon, my mistakes, offline, accessibility.
