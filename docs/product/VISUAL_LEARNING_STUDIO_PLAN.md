# Visual Learning Studio: first build (Phase 7f, CM-706)

Authorised by the owner on 2026-12-25 (APPROVAL_LOG DEC-2026-12-25-002).

## Screens

- `studio/`: published pictures that have a guided sequence, or an honest empty state.
- `studio/<name>/` and `demo/studio/`: a picture beside its steps. Steps come first on a phone and sit to the right on a wide screen.

## Using it

Previous, Next, Play (five seconds a step) or a list of all steps. A step shows the chosen layers and outlines the parts it talks about, with a dashed line and a mark on their buttons, not colour alone. Layers, zoom, part descriptions, recall mode and the text description come from the Atlas viewer. A private note can be kept on each part; it appears in the Personal Learning Space and in backups. Full screen is offered where the browser supports it.

## Data

A plate record gains an optional `steps` list (at least two): title, text, `partIds` to highlight and optional `layerIds` to show. The content check refuses unknown layers and parts that would not be on screen. A plate with steps appears in both the Atlas and the Studio.

## Budget

No new library. The page stays inside the 100 KB script budget.

## Not included

Comparing two pictures, drawing on a picture, and 3D inside the studio. Before and after is shown by steps that switch layers. Topic pages keep their own diagrams and timelines. No medical content.

## Tests

Content checks for steps. Browser at 360, 768 and 1280 px: steps, layers, play, notes, full screen, offline, accessibility.
