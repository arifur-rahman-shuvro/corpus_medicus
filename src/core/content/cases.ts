/** Clinical case records: docs/content/CLINICAL_CASE_STANDARDS.md. */
import { z } from 'zod';
import { contentStatus, difficulty, id, review, SCHEMA_VERSION } from './schema.ts';

const text = z.string().trim().min(1);
const key = z.string().regex(/^[a-z0-9-]+$/);
const unique = <T extends { id: string }>(items: T[]) => new Set(items.map((i) => i.id)).size === items.length;

export const stepKinds = [
  'presentation', 'history', 'examination', 'investigations', 'interpretation',
  'differential', 'reasoning', 'diagnosis', 'management', 'feedback',
] as const;

const decision = z
  .strictObject({
    question: text,
    multiple: z.boolean().default(false),
    options: z
      .array(z.strictObject({ id: key, text, correct: z.boolean(), feedback: text }))
      .min(2)
      .refine(unique, 'choice IDs must be unique'),
  })
  .superRefine((d, ctx) => {
    const right = d.options.filter((o) => o.correct).length;
    if (right === 0) ctx.addIssue({ code: 'custom', message: 'a decision needs a correct choice' });
    else if (!d.multiple && right > 1) ctx.addIssue({ code: 'custom', message: 'several correct choices need "multiple: true"' });
  });

const step = z
  .strictObject({
    id: key,
    kind: z.enum(stepKinds),
    information: z.array(text).default([]),
    decision: decision.optional(),
    /** Management differs by place and date, so it must say which. */
    jurisdiction: text.optional(),
    guidanceDate: z.iso.date().optional(),
  })
  .superRefine((s, ctx) => {
    if (!s.information.length && !s.decision) ctx.addIssue({ code: 'custom', message: 'a step needs information or a decision' });
    if (s.kind === 'management' && !(s.jurisdiction && s.guidanceDate)) {
      ctx.addIssue({ code: 'custom', message: 'a management step needs jurisdiction and guidanceDate' });
    }
  });

export const caseSchema = z.strictObject({
  id: id('case'),
  schemaVersion: z.literal(SCHEMA_VERSION),
  version: z.int().positive(),
  status: contentStatus,
  updated: z.iso.date(),
  review: review.optional(),
  replacedBy: id('case').optional(),
  title: text,
  summary: text,
  /** Invented patients only. */
  fictional: z.literal(true),
  difficulty,
  subjectIds: z.array(id('subject')).min(1),
  conceptIds: z.array(id('concept')).min(1),
  objectiveIds: z.array(id('objective')).min(1),
  referenceIds: z.array(id('ref')).default([]),
  uncertainty: text,
  steps: z.array(step).min(2).refine(unique, 'step IDs must be unique'),
});

export type CaseRecord = z.infer<typeof caseSchema>;
export type CaseStep = CaseRecord['steps'][number];
export type Decision = NonNullable<CaseStep['decision']>;
