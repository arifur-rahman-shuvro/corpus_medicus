/** The 14 question formats of docs/architecture/ASSESSMENT_ENGINE.md. */
import { z } from 'zod';
import { contentStatus, difficulty, id, review, SCHEMA_VERSION } from './schema.ts';

const text = z.string().trim().min(1);
const key = z.string().regex(/^[a-z0-9-]+$/);
const unique = <T extends { id: string }>(items: T[]) => new Set(items.map((i) => i.id)).size === items.length;

const common = {
  id: id('q'),
  schemaVersion: z.literal(SCHEMA_VERSION),
  version: z.int().positive(),
  status: contentStatus,
  updated: z.iso.date(),
  review: review.optional(),
  replacedBy: id('q').optional(),
  stem: text,
  explanation: text,
  difficulty,
  objectiveIds: z.array(id('objective')).min(1),
  conceptIds: z.array(id('concept')).min(1),
  referenceIds: z.array(id('ref')).default([]),
  assetId: id('asset').optional(),
};

const options = z
  .array(z.strictObject({ id: key, text, explanation: text.optional() }))
  .min(2)
  .refine(unique, 'option IDs must be unique');
const pairs = z
  .array(z.strictObject({ id: key, prompt: text, answer: text }))
  .min(2)
  .refine(unique, 'pair IDs must be unique');

const oneAnswer = <F extends string>(format: F) =>
  z.strictObject({ ...common, format: z.literal(format), options, answer: key });
const placement = <F extends string>(format: F) =>
  z.strictObject({ ...common, format: z.literal(format), pairs });
const selfRated = <F extends string>(format: F) =>
  z.strictObject({ ...common, format: z.literal(format), modelAnswer: text });

export const questionSchema = z
  .discriminatedUnion('format', [
    z.strictObject({
      ...common,
      format: z.literal('mcq'),
      statements: z
        .array(z.strictObject({ id: key, text, answer: z.boolean(), explanation: text.optional() }))
        .min(2)
        .refine(unique, 'statement IDs must be unique'),
    }),
    oneAnswer('single-best-answer'),
    oneAnswer('clinical-vignette'),
    oneAnswer('graph-interpretation'),
    oneAnswer('image-identification'),
    z.strictObject({ ...common, format: z.literal('multiple-response'), options, answers: z.array(key).min(1) }),
    placement('anatomy-labelling'),
    placement('matching'),
    placement('drag-and-drop'),
    z.strictObject({
      ...common,
      format: z.literal('fill-blank'),
      blanks: z
        .array(z.strictObject({ id: key, label: text, accept: z.array(text).min(1) }))
        .min(1)
        .refine(unique, 'blank IDs must be unique'),
    }),
    z.strictObject({
      ...common,
      format: z.literal('pathway-ordering'),
      items: z.array(z.strictObject({ id: key, text })).min(3).refine(unique, 'item IDs must be unique'),
    }),
    selfRated('short-answer'),
    selfRated('viva'),
    z.strictObject({ ...common, format: z.literal('flashcard'), back: text }),
  ])
  .superRefine((q, ctx) => {
    const known = 'options' in q ? new Set(q.options.map((o) => o.id)) : undefined;
    const answers = 'answers' in q ? q.answers : 'answer' in q ? [q.answer] : [];
    for (const a of answers) {
      if (known && !known.has(a)) ctx.addIssue({ code: 'custom', message: `answer "${a}" is not an option` });
    }
    if (new Set(answers).size !== answers.length) ctx.addIssue({ code: 'custom', message: 'answers repeat' });
  });

export type Question = z.infer<typeof questionSchema>;
export type QuestionFormat = Question['format'];
