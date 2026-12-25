# Knowledge Graph: first build (Phase 7e, CM-705)

Authorised by the owner on 2026-12-25 (APPROVAL_LOG DEC-2026-12-25-001).

## Screens

- `graph/`: the map of published concepts and topics, or an honest empty state.
- `demo/graph/`: a non-medical map of how a bicycle works.

## Using it

Choose a starting item, how many steps out (one or two) and which kinds of connection. The list of connections, each with its explanation, and the "learn first" order come first and are the full content. "Show map" draws the same items; tapping one makes it the start. At most 30 items are shown, nearest first, and the page says when some are left out.

## Data

Published relationship records, plus topic prerequisites. A connection is shown only when both ends are published.

## Library and budget

Cytoscape.js 3.35.1, MIT, no dependencies, named in ADR-006. Loaded only after "Show map", not installed with the app, included in a download. Budget: 160 KB gzip for the map code, measured once, not checked automatically. The page stays inside the 100 KB script budget before the map is opened.

The library tries to add an inline style rule, which the security policy blocks. The page supplies a placeholder element so that it does not, and the rule lives in the site stylesheet.

## Not included

Editing or saving maps, showing mastery on the map, and a whole-library overview. No medical content.

## Tests

Unit: selection of items. Browser at 360, 768 and 1280 px: list, filters, depth, map drawing and tapping, load failure, offline, accessibility.
