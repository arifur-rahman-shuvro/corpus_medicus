/** Record shapes from docs/content/CONTENT_MODEL.md and docs/international/. */
import { z } from 'zod';

export const SCHEMA_VERSION = 1;

const slug = '[a-z0-9]+(-[a-z0-9]+)*';
export const id = (prefix: string) =>
  z.string().regex(new RegExp(`^${prefix}\\.${slug}$`), `must look like "${prefix}.some-name"`);
const anyId = z.string().regex(new RegExp(`^[a-z]+\\.${slug}$`), 'must look like "type.some-name"');

const text = z.string().trim().min(1);
const date = z.iso.date();
const list = <T extends z.ZodType>(item: T) => z.array(item).default([]);

export const contentStatus = z.enum(['draft', 'in-review', 'reviewed', 'needs-update', 'retired']);
export const mappingStatus = z.enum(['draft', 'in-review', 'verified', 'needs-update', 'superseded']);

export const review = z.strictObject({ reviewer: text, role: text, date, version: z.int().positive() });
const base = { schemaVersion: z.literal(SCHEMA_VERSION) };
const tracked = {
  ...base,
  version: z.int().positive(),
  status: contentStatus,
  updated: date,
  review: review.optional(),
  replacedBy: anyId.optional(),
};

export const sectionNames = [
  'overview', 'objectives', 'prerequisites', 'foundations', 'explanation', 'structures', 'mechanisms',
  'visuals', 'clinical', 'applied', 'assessment', 'high-yield', 'misconceptions', 'references', 'related',
] as const;

export const difficulty = z.enum(['beginner', 'intermediate', 'advanced']);

export const schemas = {
  subjects: z.strictObject({
    ...tracked, id: id('subject'), name: text, description: text,
    category: z.enum(['preclinical', 'paraclinical', 'clinical']),
    relatedSubjectIds: list(id('subject')),
  }),
  concepts: z.strictObject({
    ...tracked, id: id('concept'), name: text, definition: text, difficulty, aliases: list(text),
  }),
  topics: z.strictObject({
    ...tracked, id: id('topic'), title: text, difficulty,
    subjectIds: z.array(id('subject')).min(1),
    conceptIds: z.array(id('concept')).min(1),
    prerequisiteIds: list(id('topic')),
    objectives: z.array(z.strictObject({ id: id('objective'), text })).min(1),
    sections: z.array(z.enum(sectionNames)).min(1),
    referenceIds: list(id('ref')),
    assetIds: list(id('asset')),
  }),
  references: z.strictObject({
    ...base, id: id('ref'),
    type: z.enum(['textbook', 'article', 'guideline', 'curriculum', 'website', 'dataset']),
    title: text, authors: list(text), organisation: text.optional(), year: z.int().min(1500).max(2200),
    edition: text.optional(), url: z.url().optional(), doi: text.optional(), isbn: text.optional(),
    accessDate: date.optional(), locator: text.optional(),
  }),
  assets: z.strictObject({
    ...base, id: id('asset'), path: text, format: text, kind: text,
    objectiveIds: z.array(id('objective')).min(1),
    priority: z.enum(['essential', 'recommended', 'optional']),
    source: text,
    licence: z.enum(['own-work', 'MIT', 'ISC', 'BSD-2-Clause', 'BSD-3-Clause', 'Apache-2.0', 'CC0-1.0', 'public-domain', 'CC-BY-4.0']),
    attribution: text, alt: text, bytes: z.int().positive(),
    dimensions: text.optional(), transparent: z.boolean().optional(), variants: list(text),
    usedBy: list(anyId), tool: text.optional(), prompt: text.optional(), validation: text.optional(),
    lifecycle: z.enum(['planned', 'prompt-ready', 'generated', 'under-review', 'approved', 'integrated']),
  }),
  plates: z.strictObject({
    ...tracked, id: id('plate'), title: text, description: text,
    subjectIds: z.array(id('subject')).min(1),
    width: z.int().positive(), height: z.int().positive(),
    imageAssetId: id('asset'),
    modelAssetId: id('asset').optional(),
    referenceIds: list(id('ref')),
    layers: z.array(z.strictObject({
      id: z.string().regex(new RegExp(`^${slug}$`)), name: text,
      parts: z.array(z.strictObject({
        id: z.string().regex(new RegExp(`^${slug}$`)), label: text, description: text,
        at: z.tuple([z.number(), z.number()]),
        shape: z.discriminatedUnion('type', [
          z.strictObject({ type: z.literal('circle'), cx: z.number(), cy: z.number(), r: z.number().positive() }),
          z.strictObject({ type: z.literal('rect'), x: z.number(), y: z.number(), width: z.number().positive(), height: z.number().positive() }),
          z.strictObject({ type: z.literal('path'), d: text }),
        ]),
      })).min(1),
    })).min(1),
    /** A guided sequence for the Visual Learning Studio. Without `layerIds`, layers are left as they are. */
    steps: z.array(z.strictObject({
      title: text, text,
      partIds: z.array(z.string()),
      layerIds: z.array(z.string()).min(1).optional(),
    })).min(2).optional(),
  }),
  /** A radiology series: flat pictures in order, with optional findings to reveal. */
  studies: z.strictObject({
    ...tracked, id: id('study'), title: text, description: text,
    subjectIds: z.array(id('subject')).min(1),
    modality: z.enum(['radiograph', 'ct', 'mri', 'ultrasound']),
    width: z.int().positive(), height: z.int().positive(),
    sliceAssetIds: z.array(id('asset')).min(1),
    presets: list(z.strictObject({ name: text, window: z.int().min(1).max(512), level: z.int().min(0).max(255) })),
    findings: list(z.strictObject({
      id: z.string().regex(new RegExp(`^${slug}$`)), label: text, description: text,
      slice: z.int().min(1), cx: z.number(), cy: z.number(), r: z.number().positive(),
    })),
    referenceIds: list(id('ref')),
  }),
  relationships: z.strictObject({
    ...tracked, id: id('rel'), sourceId: anyId, targetId: anyId, explanation: text,
    type: z.enum(['prerequisite', 'structural', 'functional', 'mechanistic', 'developmental', 'pathological', 'pharmacological', 'clinical', 'comparative']),
    referenceIds: list(id('ref')),
  }),
  curricula: z.strictObject({
    ...base, id: id('curriculum'), name: text,
    type: z.enum(['curriculum', 'competency-framework', 'accreditation-standard', 'licensing-exam', 'international-assessment', 'institutional']),
    authority: text, geography: text, version: text, language: text, sourceUrl: z.url(),
    documentId: text.optional(), publicationDate: date.optional(), effectiveFrom: date.optional(),
    effectiveTo: date.optional(), accessDate: date, reviewDue: date,
    status: z.enum(['draft', 'in-review', 'verified', 'needs-update', 'superseded']),
    supersededBy: id('curriculum').optional(), reuseTerms: text,
  }),
  outcomes: z.strictObject({
    ...base, id: id('outcome'), curriculumId: id('curriculum'), paraphrase: text,
    sourceCode: text.optional(), parentId: id('outcome').optional(), level: text.optional(),
  }),
  mappings: z.strictObject({
    ...base, id: id('mapping'), curriculumId: id('curriculum'), curriculumVersion: text,
    outcomeId: id('outcome'), targetId: anyId,
    coverage: z.enum(['full', 'partial']),
    depth: z.enum(['recognise', 'explain', 'apply', 'unknown']),
    priority: z.enum(['core', 'supporting', 'unknown']),
    sequence: z.int().positive().optional(),
    assessmentRelevance: z.enum(['stated', 'not-stated']),
    evidence: text, rationale: text, status: mappingStatus,
    reviewer: text.optional(), verifiedOn: date.optional(), reviewDue: date.optional(),
  }),
  guidelines: z.strictObject({
    ...base, id: id('guideline'), jurisdiction: text, organisation: text, title: text, version: text,
    publicationDate: date, accessDate: date, url: z.url(), population: text,
    targetIds: z.array(anyId).min(1), status: contentStatus, review: review.optional(), reviewDue: date,
  }),
} as const;

export type Kind = keyof typeof schemas;
export type Records = { [K in Kind]: z.infer<(typeof schemas)[K]>[] };

/** Drafts and retired records never reach learners. */
export const isVisible = (status: z.infer<typeof contentStatus>): boolean =>
  status !== 'draft' && status !== 'retired';

/** Topics that get a page: drafts and retired records are left out. */
export const publishedTopics = <T extends { status: z.infer<typeof contentStatus> }>(topics: T[]): T[] =>
  topics.filter((t) => isVisible(t.status));
