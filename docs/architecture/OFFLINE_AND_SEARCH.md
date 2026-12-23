# Offline and Search

**Task:** CM-107 · **Status:** Proposed (G1)

## Build

`astro build` → Pagefind index → `workbox-build`. The service worker ignores Pagefind's `ts` query parameter.

## Install

Manifest with name, short name "Corpus", start URL and scope under the base path, standalone display, theme colours from the design tokens, 192 and 512 px icons including maskable. Install is offered from settings, never by a blocking prompt. iOS shows Add to Home Screen instructions.

## Caches (prefix `cm-`)

| Content | Strategy |
|---|---|
| Shell, styles, scripts, fonts, offline page | precache |
| Visited pages | network first, 3 s timeout, then cache |
| Hashed build files | cache first |
| Search index | precache while under 5 MB; above that, per-subject download |
| Downloads (topic, subject) | own cache, never evicted by the app |
| 3D, slides, imaging | only on request |

## Downloads

Each scope has a build-time manifest: files, hashes, bytes. Show size before download. Fetch to a temporary cache; switch over only when every file is verified. Failed or cancelled downloads are removed. Offer update when the manifest changes.

## Updates

A new worker waits. The app shows "Update available"; reload happens when the learner accepts. Old precache is cleaned after activation; downloads stay.

## Offline states

An uncached page shows the offline page with downloaded topics. Online-only links are marked. A repair action clears app caches without touching personal data.

## Search

Indexed: titles, aliases, headings, prose, references. Filters: subject, type, difficulty, curriculum. Drafts are not indexed. Notes are searched separately in IndexedDB. Spelling tolerance and synonyms come from aliases plus a small alias index for suggestions; Pagefind's limits are measured in Phase 6, with Orama as fallback.

## Test matrix

First visit then offline; uncached page; download, offline use, removal; update from previous build; interrupted download; storage full; search online and offline.
