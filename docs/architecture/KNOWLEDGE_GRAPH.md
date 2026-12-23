# Knowledge Graph

**Task:** CM-106 · **Status:** Proposed (G1)

## Relationship

id, sourceId, targetId, type, explanation (one or more sentences, required), referenceIds, status.

| Type | Direction |
|---|---|
| prerequisite | source is needed before target; no cycles |
| structural | source is part of or adjacent to target |
| functional | source serves a function of target |
| mechanistic | source causes or modulates target |
| developmental | source gives rise to target |
| pathological | source disorder affects target |
| pharmacological | source drug acts on target |
| clinical | source explains a finding or decision in target |
| comparative | symmetric |

Each pair and type appears once. No relationship exists only to make the graph look richer.

## Exploration

Start from one node with its neighbours (at most about 30 at once), filter by type and subject, open a relationship to read why. A list view gives the same information for keyboard and screen-reader users.

## Build checks

Unknown node, missing explanation, duplicate edge, prerequisite cycle.
