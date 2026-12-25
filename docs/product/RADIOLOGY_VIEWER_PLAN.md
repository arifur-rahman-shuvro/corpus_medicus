# Radiology viewer (Phase 7i, rest of CM-701)

Authorised by the owner on 2026-12-25 (APPROVAL_LOG DEC-2026-12-25-005).

## Screens

- `atlas/`: a list of published series, or an honest empty state.
- `atlas/imaging/<name>/` and `demo/imaging/`: the viewer.

## Controls

Slices by slider or buttons, zoom and pan (buttons, pinch, drag, keys), window width and level with presets, invert, compare two slices side by side, findings hidden until asked for, and a text description.

## Data

A `studies` record lists picture assets in order, presets, findings and references. The content check refuses missing or oversized pictures (250 KB each), findings off the series and unreferenced published studies.

## Formats and limits

PNG, WebP or JPEG, 8-bit. Windowing spreads the greys in the file and cannot recover what was lost on export; values are not Hounsfield units. DICOM is not read. No new library.

## Pictures and privacy

Demo slices are drawn by `scripts/make-demo-phantom.mjs`: a made-up object, no patient. A real picture needs reuse rights, documented consent and no identifying details ([ASSET_WORKFLOW](../assets/ASSET_WORKFLOW.md)); the content check cannot verify that, so a person must.

## Tests

Windowing and content rules; browser at 360, 768 and 1280 px: controls, findings, comparison, load failure, offline, accessibility.
