# Science Lab: first build (Phase 7b, CM-702)

Authorised by the owner on 2026-12-24 (APPROVAL_LOG DEC-2026-12-24-004). Follows [SIMULATION_ENGINE.md](../architecture/SIMULATION_ENGINE.md).

## Screens

- `science-lab/`: published experiments, or an honest empty state with links to the demos.
- `science-lab/<name>/`: one experiment.
- `demo/simulation/` and `demo/pendulum/`: two non-medical demos.

## An experiment

One TypeScript file, `src/simulations/<name>.sim.ts`, because its equations are code. ID `sim.<name>`.

- Inputs with units, limits, step and, where one exists, a usual range with its source.
- Outputs, equations, mechanism, assumptions, limitations, objective and reference IDs.
- Test cases worked by hand or cited, and direction checks ("longer string, longer period").

## On screen

Change a value with a slider or the − and + buttons; see results, graph and table; predict one output before the next change and check it; read the mechanism, equations, assumptions and limitations.

## Checks before publishing

A published experiment stops the build if its test cases or direction checks fail, a value at any input limit gives no result, or an objective or reference ID is unknown or missing. A named reviewer is still needed for `reviewed`.

## Offline and search

Experiment code installs with the app. Each page can be downloaded and is found by the "simulation" search filter.

## Not included

No new packages. No animation (so nothing to pause). No saved runs or comparison of two curves; see the improvement backlog. No medical experiments.

## Tests

Unit: engine checks and both demos. Browser at 360, 768 and 1280 px: controls, prediction, limits, offline use, accessibility.
