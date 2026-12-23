# Target Repository Structure

A plan, not a list of folders to create now. Each folder appears in the phase shown, when it first holds a real file.

```text
corpus_medicus/
├── AGENTS.md  CLAUDE.md  README.md
├── CHANGELOG.md                      2
├── THIRD_PARTY_NOTICES.md            1
├── astro.config.mjs  package.json
├── package-lock.json  tsconfig.json  2
├── .github/workflows/                2   ci, preview, release
├── project/                          state, roadmap, approvals, risks
├── docs/
│   ├── audit/  architecture/  international/  content/  development/
│   ├── product/  decisions/          1
│   ├── design/  privacy/  testing/   1
│   └── assets/                       1   workflow, prompts, licence rules
├── public/                           2   icons, fonts
│   ├── images/  models/              7
├── src/
│   ├── pages/                        2   routes
│   ├── components/                   2   layout, navigation, topic, assessment, common
│   ├── styles/                       2
│   ├── content/                      3
│   │   ├── subjects/  topics/  concepts/  references/  assets/
│   │   ├── curricula/  mappings/  regions/
│   │   └── assessments/              4
│   ├── core/                         3   schemas, registries, urls
│   │   ├── local-data/               5
│   │   └── offline/                  6
│   ├── engines/                      4   assessment, simulation, curriculum,
│   │                                     knowledge, mastery, revision, search, asset
│   └── experiences/                  7   atlas, science-lab, clinical-lab, arena,
│                                         graph, studio, revision
├── scripts/                          2   checks, search index, service worker
└── tests/
    ├── unit/                         2
    ├── integration/  fixtures/       3
    └── e2e/                          2
```

Rules: one topic lives in `src/content/topics/<slug>/`; synthetic fixtures live only in `tests/fixtures/`; numbers above are the roadmap phase.
