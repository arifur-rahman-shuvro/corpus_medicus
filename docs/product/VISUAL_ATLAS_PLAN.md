# Visual Atlas: first step (Phase 7a)

Authorised by the owner on 2026-12-24 (APPROVAL_LOG DEC-2026-12-24-003). Part of CM-701.

## Scope

In this step:
- Plate viewer (structure explorer): picture, layers, numbered parts, recall mode, text description.
- Image deep zoom: 1× to 8× with buttons, pinch, drag and keyboard.
- First 3D viewer with a 2D fallback.
- A non-medical demo plate (a toy house). No medical content.

Later in CM-701, not dropped:
- Radiology viewer (slice series, windowing presets, side-by-side compare).
- Tiled deep zoom for very large microscopy images, only if real images exceed the image budget.

## Screens

- `atlas/`: published plates, or an honest empty state, and a link to the demo.
- `atlas/<name>/`: one plate. Only reviewed or in-review plates are built.
- `demo/atlas/`: the demo plate.

## A plate

A record in `src/content/plates/`: title, description, size, layers, parts with marker positions, an optional picture asset and an optional 3D asset. A 3D model names its objects after the part IDs, so one list of parts drives both views.

## Formats and budgets

| File | Format | Budget |
|---|---|---|
| Picture | SVG, WebP, PNG or JPEG | SVG 150 KB, others 250 KB |
| 3D model | GLB, plain colours, no textures, no compression extensions | 5 MB; aim under 1.5 MB for phones |
| 3D code | loaded only after "Show 3D view" | 300 KB gzip (250 KB now) |

File budgets follow [ASSET_WORKFLOW.md](../assets/ASSET_WORKFLOW.md) and are checked for plate assets before each build. The 3D code size was measured once and has no automated check.

Textures are left out because the loader reads them through `blob:` addresses, which the security policy blocks. Revisit with the first textured model.

## Dependencies and licences

| Package or asset | Version | Licence | Shipped |
|---|---|---|---|
| three | 0.188.0 | MIT | yes |
| @react-three/fiber (and its dependencies) | 9.8.2 | MIT | yes |
| @types/three | 0.188.0 | MIT | no |
| demo-house.svg, demo-house.glb | made for this project | own work | yes |

Every real picture or model needs an asset record with source, licence, attribution and text alternative.

## Fallback

The picture view is the default and always works. The 3D view is replaced by it, with a plain message, when the browser has no WebGL 2, the model or code cannot load, or the graphics context is lost.

## Offline

The 3D code and models are not installed with the app. They are cached on first use and included in the plate's "Download for offline".

## Tests

Zoom arithmetic (unit), plate validation (integration), and browser tests at 360, 768 and 1280 px: zoom, drag, keyboard, layers, 3D load and controls, no-WebGL and failed-model fallbacks, offline use of a downloaded plate, script budget and accessibility. A real mid-range Android phone check is the owner's.
