# Simulation Engine

**Task:** CM-106 · **Status:** Proposed (G1)

## Definition

id, title, objectiveIds, inputs (name, symbol, unit, default, min, max, step, physiological range and its reference), outputs (name, unit), equations (shown to the learner), assumptions, limitations, referenceIds, testCases, version, status.

## Model

A pure function `run(inputs, time) → values and series`. No randomness without a supplied seed. Units are converted at the edges only. Values outside `min`/`max` are refused; values outside the physiological range are allowed and labelled. A non-finite result shows an error, never a graph.

## Interface

Change a variable, see the response, inspect graph and table, read the mechanism, predict, check. Every graph has a table. Animation can be paused and respects reduced motion.

## Validation

1. Test cases with expected values taken from a cited source or worked by hand, with a stated tolerance (default 1% for equations; wider only with a written reason).
2. Direction tests: raising an input moves each output the documented way.
3. Boundary tests at min, max and default.
4. A named reviewer checks behaviour before `reviewed`.

As built: see [SCIENCE_LAB_PLAN.md](../product/SCIENCE_LAB_PLAN.md). Definitions also carry `mechanism` and `directions`.

Every simulation says: "Simplified educational model. Not for clinical calculation."
