# Asset Workflow

**Task:** CM-105 · **Status:** Proposed (G1)

## Lifecycle

`planned` → `prompt-ready` → `generated` → `under-review` → `approved` → `integrated`. Failed review goes back with reasons. Only `approved` or `integrated` assets are published. An externally sourced file skips `prompt-ready`.

## Audit before production

For each topic list every asset with objective, priority (essential, recommended, optional), format, how it will be made, and the record fields in the [content model](../content/CONTENT_MODEL.md).

## How to make a visual, in order of preference

1. Own SVG or HTML, editable and accessible.
2. An existing asset with an allowed licence.
3. A validated 3D model.
4. A generated image, for illustration only; never the sole source for anatomy, microscopy or imaging.

A static image never replaces a required simulation.

## Licences

| Allowed | Condition |
|---|---|
| MIT, ISC, BSD, Apache-2.0 | keep notices |
| CC0, public domain | record the source |
| CC BY | attribution; say if modified |

Excluded without new approval: share-alike, non-commercial, no-derivatives, unclear or "free to use" with no licence. Patient images need documented consent and reuse rights; otherwise they are not used. Each file is checked separately from the software that shows it.

## Prompt standard for generated or commissioned visuals

Subject and learning purpose; view and orientation; structures and spatial relations; labels (added later as SVG, not baked into the image); style, colours, background; aspect ratio, size, transparency, format; exclusions; accuracy constraints; where it will appear; repository folder and file name.

## Visual review

Orientation, structures, proportions, labels, spatial and physiological relations, licence, alt text. The reviewer and date are recorded.

## Files and budgets

`public/images/<topic>/`, `public/models/<topic>/`; lower-case kebab names. SVG at most 150 KB, raster 250 KB per displayed image, 3D model 5 MB (ask before exceeding). Larger files are opt-in downloads.
