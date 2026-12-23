# Next Task

**Task:** Phase 3 — registries and content engine (CM-301 to CM-306).
**Status:** Ready.

## Scope

Implement [the content model](../docs/content/CONTENT_MODEL.md) as Zod schemas with build-time integrity checks, the curriculum registry and mapping schemas, typed relationships and the regional guideline layer. Synthetic fixtures only, in `tests/fixtures/`.

## Acceptance criteria

- Valid fixtures pass; each broken fixture fails the build with a clear message.
- `reviewed` is refused without a reviewer and date.
- No fixture appears in the built site.

## Still open from Phase 2

Confirm the preview opens on the owner's Android phone.
