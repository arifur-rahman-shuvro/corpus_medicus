/** Cross-record integrity rules. Schema shape is checked while loading. */
import { existsSync, statSync } from 'node:fs';
import { join, normalize, sep } from 'node:path';
import type { Loaded } from './load.ts';
import { isVisible } from './schema.ts';

export interface Options {
  publicDir: string;
  today: string;
  /** Only tests may load synthetic `zz-test-` records. */
  allowFixtures?: boolean;
}

export interface Report {
  errors: string[];
  warnings: string[];
}

/** Returns one cycle as a list of IDs, or undefined. */
export function findCycle(edges: Map<string, string[]>): string[] | undefined {
  const done = new Set<string>();
  const stack: string[] = [];
  const visit = (node: string): string[] | undefined => {
    if (done.has(node)) return;
    const at = stack.indexOf(node);
    if (at >= 0) return [...stack.slice(at), node];
    stack.push(node);
    for (const next of edges.get(node) ?? []) {
      const cycle = visit(next);
      if (cycle) return cycle;
    }
    stack.pop();
    done.add(node);
    return;
  };
  for (const node of edges.keys()) {
    const cycle = visit(node);
    if (cycle) return cycle;
  }
  return;
}

export function validate({ records: r, prose, errors: loadErrors }: Loaded, options: Options): Report {
  const errors = [...loadErrors];
  const warnings: string[] = [];
  const fail = (who: string, message: string) => errors.push(`${who}: ${message}`);

  const ids = new Set<string>();
  const add = (value: string) => {
    if (ids.has(value)) fail(value, 'duplicate ID');
    ids.add(value);
    if (!options.allowFixtures && /\.zz-test-/.test(value)) fail(value, 'synthetic test fixture in real content');
  };
  for (const records of Object.values(r)) for (const record of records) add(record.id);
  for (const topic of r.topics) for (const objective of topic.objectives) add(objective.id);

  const set = (records: { id: string }[]) => new Set(records.map((x) => x.id));
  const subjects = set(r.subjects);
  const concepts = set(r.concepts);
  const topics = set(r.topics);
  const references = set(r.references);
  const assets = set(r.assets);
  const curricula = new Map(r.curricula.map((c) => [c.id, c]));
  const outcomes = new Map(r.outcomes.map((o) => [o.id, o]));
  const objectives = new Set(r.topics.flatMap((t) => t.objectives.map((o) => o.id)));
  const nodes = new Set([...subjects, ...concepts, ...topics]);
  const targets = new Set([...concepts, ...topics, ...objectives]);

  const need = (who: string, field: string, values: string[], known: { has(v: string): boolean }) => {
    for (const value of values) if (!known.has(value)) fail(who, `${field}: unknown ID "${value}"`);
  };

  // Status, review and retirement rules for every record that carries them.
  for (const record of [...r.subjects, ...r.concepts, ...r.topics, ...r.plates, ...r.studies, ...r.relationships, ...r.assessments, ...r.cases]) {
    if (record.status === 'reviewed') {
      if (!record.review) fail(record.id, 'status "reviewed" needs a review with reviewer and date');
      else if (record.review.version !== record.version) fail(record.id, 'the review is for another version; set status to "in-review"');
      else if (record.review.date > options.today) fail(record.id, 'review date is in the future');
    }
    if (record.status === 'retired' && !record.replacedBy) fail(record.id, 'a retired record needs replacedBy');
    if (record.replacedBy) need(record.id, 'replacedBy', [record.replacedBy], ids);
  }
  for (const g of r.guidelines) {
    if (g.status === 'reviewed' && !g.review) fail(g.id, 'status "reviewed" needs a review with reviewer and date');
    need(g.id, 'targetIds', g.targetIds, targets);
    if (g.reviewDue < options.today) warnings.push(`${g.id}: guideline review is overdue (${g.reviewDue})`);
  }

  for (const q of r.assessments) {
    need(q.id, 'objectiveIds', q.objectiveIds, objectives);
    need(q.id, 'conceptIds', q.conceptIds, concepts);
    need(q.id, 'referenceIds', q.referenceIds, references);
    if (q.assetId) need(q.id, 'assetId', [q.assetId], assets);
    if (isVisible(q.status) && q.referenceIds.length === 0) fail(q.id, 'a published question needs at least one reference');
  }

  for (const s of r.subjects) need(s.id, 'relatedSubjectIds', s.relatedSubjectIds, subjects);

  for (const t of r.topics) {
    need(t.id, 'subjectIds', t.subjectIds, subjects);
    need(t.id, 'conceptIds', t.conceptIds, concepts);
    need(t.id, 'prerequisiteIds', t.prerequisiteIds, topics);
    need(t.id, 'referenceIds', t.referenceIds, references);
    need(t.id, 'assetIds', t.assetIds, assets);
    const prefix = `objective.${t.id.slice('topic.'.length)}-`;
    for (const o of t.objectives) if (!o.id.startsWith(prefix)) fail(t.id, `objective "${o.id}" must start with "${prefix}"`);
    if (isVisible(t.status)) {
      if (t.referenceIds.length === 0) fail(t.id, 'a published topic needs at least one reference');
      for (const assetId of t.assetIds) {
        const asset = r.assets.find((a) => a.id === assetId);
        if (asset && asset.lifecycle !== 'approved' && asset.lifecycle !== 'integrated') {
          fail(t.id, `asset "${assetId}" is not approved`);
        }
      }
    }
  }

  for (const plate of r.plates) {
    need(plate.id, 'subjectIds', plate.subjectIds, subjects);
    need(plate.id, 'referenceIds', plate.referenceIds, references);
    const used = [plate.imageAssetId, ...(plate.modelAssetId ? [plate.modelAssetId] : [])];
    need(plate.id, 'assets', used, assets);
    const parts = plate.layers.flatMap((l) => l.parts);
    if (new Set(parts.map((p) => p.id)).size !== parts.length) fail(plate.id, 'part IDs must be unique');
    if (new Set(plate.layers.map((l) => l.id)).size !== plate.layers.length) fail(plate.id, 'layer IDs must be unique');
    for (const p of parts) {
      const [x, y] = p.at;
      if (x < 0 || y < 0 || x > plate.width || y > plate.height) fail(plate.id, `part "${p.id}" is marked outside the picture`);
    }
    for (const step of plate.steps ?? []) {
      const layers = step.layerIds ? plate.layers.filter((l) => step.layerIds!.includes(l.id)) : plate.layers;
      if (step.layerIds && layers.length !== step.layerIds.length) fail(plate.id, `step "${step.title}" names a missing layer`);
      const visible = new Set(layers.flatMap((l) => l.parts.map((p) => p.id)));
      for (const partId of step.partIds) {
        if (!visible.has(partId)) fail(plate.id, `step "${step.title}" highlights "${partId}", which is not on screen`);
      }
    }
    for (const assetId of used) {
      const asset = r.assets.find((a) => a.id === assetId);
      if (!asset) continue;
      const model = assetId === plate.modelAssetId;
      if ((asset.format === 'glb') !== model) fail(plate.id, `asset "${assetId}" has the wrong format for a ${model ? '3D model' : 'picture'}`);
      // Budgets from docs/assets/ASSET_WORKFLOW.md.
      const budget = model ? 5 * 1024 : asset.format === 'svg' ? 150 : 250;
      if (asset.bytes > budget * 1024) fail(plate.id, `asset "${assetId}" is over the size budget`);
      if (isVisible(plate.status) && asset.lifecycle !== 'approved' && asset.lifecycle !== 'integrated') fail(plate.id, `asset "${assetId}" is not approved`);
    }
    if (isVisible(plate.status) && plate.referenceIds.length === 0) fail(plate.id, 'a published plate needs at least one reference');
  }

  for (const study of r.studies) {
    need(study.id, 'subjectIds', study.subjectIds, subjects);
    need(study.id, 'referenceIds', study.referenceIds, references);
    need(study.id, 'sliceAssetIds', study.sliceAssetIds, assets);
    if (new Set(study.findings.map((f) => f.id)).size !== study.findings.length) fail(study.id, 'finding IDs must be unique');
    for (const f of study.findings) {
      if (f.slice > study.sliceAssetIds.length) fail(study.id, `finding "${f.id}" is on a slice that does not exist`);
      if (f.cx < 0 || f.cy < 0 || f.cx > study.width || f.cy > study.height) fail(study.id, `finding "${f.id}" is marked outside the picture`);
    }
    for (const assetId of study.sliceAssetIds) {
      const asset = r.assets.find((a) => a.id === assetId);
      if (!asset) continue;
      if (!['png', 'webp', 'jpg'].includes(asset.format)) fail(study.id, `asset "${assetId}" must be a png, webp or jpg picture`);
      if (asset.bytes > 250 * 1024) fail(study.id, `asset "${assetId}" is over the size budget`);
      if (isVisible(study.status) && asset.lifecycle !== 'approved' && asset.lifecycle !== 'integrated') fail(study.id, `asset "${assetId}" is not approved`);
    }
    if (isVisible(study.status) && study.referenceIds.length === 0) fail(study.id, 'a published study needs at least one reference');
  }

  for (const c of r.cases) {
    need(c.id, 'subjectIds', c.subjectIds, subjects);
    need(c.id, 'conceptIds', c.conceptIds, concepts);
    need(c.id, 'objectiveIds', c.objectiveIds, objectives);
    need(c.id, 'referenceIds', c.referenceIds, references);
    if (isVisible(c.status) && c.referenceIds.length === 0) fail(c.id, 'a published case needs at least one reference');
  }

  for (const ref of r.references) {
    if (!ref.url && !ref.doi && !ref.isbn) fail(ref.id, 'needs a url, doi or isbn');
    if (ref.url && !ref.accessDate) fail(ref.id, 'an online source needs accessDate');
    if (ref.authors.length === 0 && !ref.organisation) fail(ref.id, 'needs authors or organisation');
  }

  for (const a of r.assets) {
    need(a.id, 'objectiveIds', a.objectiveIds, objectives);
    need(a.id, 'usedBy', a.usedBy, ids);
    if (a.lifecycle !== 'approved' && a.lifecycle !== 'integrated') continue;
    const file = normalize(join(options.publicDir, a.path));
    if (!file.startsWith(normalize(options.publicDir) + sep)) fail(a.id, 'path leaves the public folder');
    else if (!existsSync(file) || !statSync(file).isFile()) fail(a.id, `file not found: ${a.path}`);
    else if (statSync(file).size !== a.bytes) fail(a.id, `bytes is ${a.bytes} but the file has ${statSync(file).size}`);
  }

  const edges = new Set<string>();
  const prerequisites = new Map<string, string[]>();
  const link = (from: string, to: string) => prerequisites.set(from, [...(prerequisites.get(from) ?? []), to]);
  for (const t of r.topics) for (const p of t.prerequisiteIds) link(p, t.id);
  for (const rel of r.relationships) {
    need(rel.id, 'sourceId', [rel.sourceId], nodes);
    need(rel.id, 'targetId', [rel.targetId], nodes);
    need(rel.id, 'referenceIds', rel.referenceIds, references);
    if (rel.sourceId === rel.targetId) fail(rel.id, 'links a record to itself');
    const pair = rel.type === 'comparative' ? [rel.sourceId, rel.targetId].sort() : [rel.sourceId, rel.targetId];
    const key = `${rel.type}|${pair.join('|')}`;
    if (edges.has(key)) fail(rel.id, 'duplicate relationship');
    edges.add(key);
    if (rel.type === 'prerequisite') link(rel.sourceId, rel.targetId);
  }
  const cycle = findCycle(prerequisites);
  if (cycle) fail('prerequisites', `cycle: ${cycle.join(' -> ')}`);

  for (const c of r.curricula) {
    if (c.status === 'superseded' && !c.supersededBy) fail(c.id, 'a superseded curriculum needs supersededBy');
    if (c.supersededBy) need(c.id, 'supersededBy', [c.supersededBy], curricula);
    if (c.reviewDue < options.today) warnings.push(`${c.id}: curriculum review is overdue (${c.reviewDue})`);
  }
  for (const o of r.outcomes) {
    need(o.id, 'curriculumId', [o.curriculumId], curricula);
    if (o.parentId) need(o.id, 'parentId', [o.parentId], outcomes);
  }
  for (const m of r.mappings) {
    need(m.id, 'curriculumId', [m.curriculumId], curricula);
    need(m.id, 'outcomeId', [m.outcomeId], outcomes);
    need(m.id, 'targetId', [m.targetId], targets);
    const curriculum = curricula.get(m.curriculumId);
    if (curriculum && curriculum.version !== m.curriculumVersion) fail(m.id, 'curriculumVersion does not match the curriculum');
    const outcome = outcomes.get(m.outcomeId);
    if (outcome && outcome.curriculumId !== m.curriculumId) fail(m.id, 'outcome belongs to another curriculum');
    if (curriculum?.type === 'accreditation-standard') fail(m.id, 'accreditation standards are never mapped to topics');
    if (m.status === 'verified' && !(m.reviewer && m.verifiedOn && m.reviewDue)) {
      fail(m.id, 'status "verified" needs reviewer, verifiedOn and reviewDue');
    }
    if (m.reviewDue && m.reviewDue < options.today) warnings.push(`${m.id}: mapping review is overdue (${m.reviewDue})`);
  }

  for (const p of prose) {
    if (!p.topicId) fail(p.file, 'prose without a valid topic.yaml beside it');
    // Pages find prose by folder name, so it must match the topic ID.
    else if (p.file.split(/[\\/]/).at(-2) !== p.topicId.slice('topic.'.length)) fail(p.file, `folder must be named after ${p.topicId}`);
    for (const [, cited] of p.text.matchAll(/<Cite\s[^>]*?ref="([^"]*)"/g)) {
      const topic = r.topics.find((t) => t.id === p.topicId);
      if (!references.has(cited!)) fail(p.file, `cites unknown reference "${cited}"`);
      else if (topic && !topic.referenceIds.includes(cited!)) fail(p.file, `cites "${cited}", which the topic does not list`);
    }
  }

  return { errors, warnings };
}
