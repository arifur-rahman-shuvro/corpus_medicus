# System Architecture Overview

**Status: Directional specification — detailed design and stack approval pending.**

## 1. System context

Corpus Medicus is intended to be a static-first medical learning application. Build-time tooling produces the application and content artifacts. The browser delivers the experience and stores personal learning data locally.

## 2. High-level architecture

```mermaid
flowchart TB
  subgraph Build["Build time"]
    CONTENT["Structured medical content"]
    CURR["Curriculum registries and mappings"]
    ASSETS["Validated visual assets"]
    VALIDATE["Schema, reference, asset and link validation"]
    GENERATE["Static site and search-index generation"]
    CONTENT --> VALIDATE
    CURR --> VALIDATE
    ASSETS --> VALIDATE
    VALIDATE --> GENERATE
  end

  subgraph Delivery["Static hosting"]
    APP["Static application, pages and assets"]
  end

  subgraph Browser["Learner device"]
    UI["Learning environments"]
    ENGINE["Learning, assessment and visualization engines"]
    LOCAL["IndexedDB / local preferences"]
    CACHE["Service worker and Cache Storage"]
    UI --> ENGINE
    ENGINE <--> LOCAL
    UI <--> CACHE
  end

  GENERATE --> APP
  APP --> UI
```

## 3. Architectural boundaries

### Build-time responsibilities

- Validate and transform structured content.
- Validate references, curriculum mappings, and asset metadata.
- Generate static pages and search indexes.
- Produce optimized assets and deployment artifacts.
- Run tests and quality checks.

### Browser runtime responsibilities

- Render learning environments.
- Run local interactive simulations and assessments.
- Manage notes, bookmarks, progress, mastery, and revision locally.
- Search indexed content available to the device.
- Cache application and user-selected content for offline use.
- Provide export/import and storage management.

### Explicitly excluded unless owner approves a change

- Backend application server.
- Hosted database or server-side user profiles.
- Mandatory authentication.
- Cloud synchronization.
- Server-side AI inference or recommendations.
- Server analytics requiring user tracking.
- Real-time collaboration.

## 4. Core architectural domains

1. Product shell and navigation.
2. Subject and topic content system.
3. Global medical knowledge identifiers.
4. Curriculum registry and mapping.
5. Visual asset and provenance management.
6. Topic experience renderer.
7. Visualization and simulation engines.
8. Assessment and question engine.
9. Knowledge graph.
10. Mastery and spaced-revision engine.
11. Local personal learning data.
12. Search and indexing.
13. PWA and offline delivery.
14. Validation, testing, and release automation.

## 5. Data separation

Keep these concerns distinct:

- Core medical knowledge.
- Curriculum-specific mapping.
- Examination-specific assessment metadata.
- Clinical jurisdiction and guideline metadata.
- Visual assets and their licenses.
- User-generated personal learning data.
- Application presentation and interaction configuration.

Do not duplicate core medical explanations to represent different curricula. Map learning objectives and emphasis to reusable concepts.

## 6. Reliability and quality

Every data contract must be validated. Every simulation must document equations, assumptions, ranges, and limitations. Every external asset must have provenance and license metadata. Offline behavior must be tested rather than assumed.

## 7. Decisions still required

- Final framework and language versions.
- Content format and schema validation strategy.
- Component and visualization libraries.
- Local database abstraction.
- PWA/service-worker strategy.
- Search engine.
- Charting and graph libraries.
- Testing stack.
- Static hosting and deployment details.

These decisions belong in numbered ADRs after technical evaluation and owner approval.

Proposals for each are in [TECHNOLOGY_DECISIONS.md](TECHNOLOGY_DECISIONS.md) and [TECHNICAL_ARCHITECTURE.md](TECHNICAL_ARCHITECTURE.md), awaiting approval.
