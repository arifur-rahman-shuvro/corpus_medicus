import { execFileSync } from 'node:child_process';
import { appendFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { stiffBicycle } from '../../src/demo/case';
import { loadContent } from '../../src/core/content/load';
import { isVisible } from '../../src/core/content/schema';
import { findCycle, validate } from '../../src/core/content/validate';

const fixtures = 'tests/fixtures/valid';
const temporary: string[] = [];
afterEach(() => temporary.splice(0).forEach((dir) => rmSync(dir, { recursive: true, force: true })));

function check(root = fixtures, allowFixtures = true, today = '2026-12-23') {
  return validate(loadContent(join(root, 'content')), { publicDir: join(root, 'public'), today, allowFixtures });
}

/** Copy the valid fixtures and break one file. */
function broken(file: string, from: string | null, to: string): string {
  const root = mkdtempSync(join(tmpdir(), 'cm-content-'));
  temporary.push(root);
  cpSync(fixtures, root, { recursive: true });
  const path = join(root, 'content', file);
  if (from === null) appendFileSync(path, to);
  else {
    const text = readFileSync(path, 'utf8');
    if (!text.includes(from)) throw new Error(`fixture no longer contains "${from}"`);
    writeFileSync(path, text.replace(from, to));
  }
  return root;
}

const alpha = 'topics/zz-test-alpha/topic.yaml';

describe('content rules', () => {
  it('accepts the valid fixtures', () => expect(check()).toEqual({ errors: [], warnings: [] }));

  it('refuses fixtures as real content', () => {
    expect(check(fixtures, false).errors.join('\n')).toContain('synthetic test fixture');
  });

  it.each([
    ['a malformed ID', 'concepts/one.yaml', 'concept.zz-test-one', 'concept.ZZ', 'must look like'],
    ['a duplicate ID', 'concepts/two.yaml', 'concept.zz-test-two', 'concept.zz-test-one', 'duplicate ID'],
    ['an unknown field', 'concepts/one.yaml', null, 'colour: red\n', 'Unrecognized key'],
    ['an unknown ID', alpha, '[concept.zz-test-one]', '[concept.zz-test-none]', 'unknown ID'],
    ['a prerequisite cycle', alpha, 'sections:', 'prerequisiteIds: [topic.zz-test-beta]\nsections:', 'cycle'],
    ['"reviewed" without a reviewer', alpha, 'status: in-review', 'status: reviewed', 'needs a review'],
    ['a review of an old version', alpha, 'status: in-review', 'status: reviewed\nreview: { reviewer: Z, role: Z, date: 2026-12-01, version: 2 }', 'another version'],
    ['a published topic without references', alpha, 'referenceIds: [ref.zz-test-source]', 'referenceIds: []', 'at least one reference'],
    ['a question with an unknown concept', 'assessments/zz-test.yaml', '[concept.zz-test-one]', '[concept.zz-test-none]', 'unknown ID'],
    ['a question with a missing answer option', 'assessments/zz-test.yaml', 'answer: a', 'answer: z', 'not an option'],
    ['a published question without references', 'assessments/zz-test.yaml', '[ref.zz-test-source]', '[]', 'question needs at least one reference'],
    ['an unapproved asset in a published topic', 'assets/square.yaml', 'lifecycle: approved', 'lifecycle: generated', 'is not approved'],
    ['a missing asset file', 'assets/square.yaml', 'path: images/zz-test-square.svg', 'path: images/none.svg', 'file not found'],
    ['an asset path outside public', 'assets/square.yaml', 'path: images/zz-test-square.svg', 'path: ../content/x', 'leaves the public folder'],
    ['empty alt text', 'assets/square.yaml', 'alt: A plain square.', 'alt: ""', 'alt'],
    ['a share-alike licence', 'assets/square.yaml', 'licence: own-work', 'licence: CC-BY-SA-4.0', 'licence'],
    ['an online source without access date', 'references/source.yaml', 'accessDate: 2026-12-23\n', '', 'needs accessDate'],
    ['"verified" without a reviewer', 'mappings/first.yaml', 'status: draft', 'status: verified', 'needs reviewer'],
    ['a mapping to another version', 'mappings/first.yaml', 'curriculumVersion: "1"', 'curriculumVersion: "2"', 'does not match'],
    ['mapping an accreditation standard', 'curricula/framework.yaml', 'type: institutional', 'type: accreditation-standard', 'never mapped'],
    ['citing an unknown reference', 'topics/zz-test-alpha/index.mdx', null, '<Cite ref="ref.zz-test-none" />\n', 'unknown reference'],
    ['invalid YAML', 'concepts/one.yaml', null, ': : [\n', 'invalid YAML'],
  ] as const)('rejects %s', (_name, file, from, to, message) => {
    expect(check(broken(file, from, to)).errors.join('\n')).toContain(message);
  });

  it('accepts a current, complete review', () => {
    const root = broken(alpha, 'status: in-review', 'status: reviewed\nreview: { reviewer: Z, role: Z, date: 2026-12-01, version: 1 }');
    expect(check(root).errors).toEqual([]);
  });

  it('warns about overdue reviews without failing', () => {
    const report = check(fixtures, true, '2100-01-01');
    expect(report.errors).toEqual([]);
    expect(report.warnings).toHaveLength(2);
  });

  it('finds cycles and passes a diamond', () => {
    expect(findCycle(new Map([['a', ['b']], ['b', ['a']]]))).toEqual(['a', 'b', 'a']);
    expect(findCycle(new Map([['a', ['b', 'c']], ['b', ['d']], ['c', ['d']]]))).toBeUndefined();
  });

  it('hides drafts and retired records', () => {
    expect(['draft', 'in-review', 'reviewed', 'needs-update', 'retired'].filter((s) => isVisible(s as never)))
      .toEqual(['in-review', 'reviewed', 'needs-update']);
  });

  it('stops the build command on broken content', () => {
    const root = broken(alpha, '[concept.zz-test-one]', '[concept.zz-test-none]');
    const run = () =>
      execFileSync(process.execPath, ['scripts/check-content.ts'], {
        env: { ...process.env, CONTENT_DIR: join(root, 'content'), PUBLIC_DIR: join(root, 'public') },
        stdio: 'pipe',
      });
    expect(run).toThrow(/unknown ID/);
  });
});

describe('atlas plates', () => {
  const plate = `
id: plate.zz-test-square
schemaVersion: 1
version: 1
status: in-review
updated: 2026-12-23
title: ZZ Test Plate
description: Synthetic record.
subjectIds: [subject.zz-test-subject]
width: 100
height: 100
imageAssetId: asset.zz-test-square
referenceIds: [REF]
layers:
  - id: only
    name: Only
    parts:
      - { id: square, label: Square, description: A square., at: [50, 50], shape: { type: rect, x: 10, y: 10, width: 80, height: 80 } }
`;
  const reference = /^id: (ref\.[\w-]+)$/m.exec(readFileSync(join(fixtures, 'content/references/source.yaml'), 'utf8'))![1]!;
  const withPlate = (from = '', to = '') => {
    const root = broken('subjects/zz-test.yaml', null, '');
    mkdirSync(join(root, 'content/plates'));
    writeFileSync(join(root, 'content/plates/one.yaml'), plate.replace('REF', reference).replace(from, to));
    return check(root).errors.join('\n');
  };

  it('accepts a complete plate', () => expect(withPlate()).toBe(''));
  it.each([
    ['a marker outside the picture', 'at: [50, 50]', 'at: [500, 50]', 'outside the picture'],
    ['a missing picture', 'asset.zz-test-square', 'asset.zz-test-none', 'unknown ID'],
    ['a picture used as a model', 'referenceIds', 'modelAssetId: asset.zz-test-square\nreferenceIds', 'wrong format for a 3D model'],
    ['a published plate without a reference', `[${reference}]`, '[]', 'needs at least one reference'],
  ])('refuses %s', (_, from, to, message) => expect(withPlate(from, to)).toContain(message));

  const steps = (second: string) => `layers:`.replace('layers:', `steps:
  - { title: One, text: First., partIds: [square] }
  - ${second}
layers:`);
  it('accepts a studio sequence', () => expect(withPlate('layers:', steps('{ title: Two, text: Second., partIds: [], layerIds: [only] }'))).toBe(''));
  it.each([
    ['a step with a missing layer', '{ title: Two, text: Second., partIds: [], layerIds: [none] }', 'missing layer'],
    ['a step lighting a missing part', '{ title: Two, text: Second., partIds: [circle] }', 'not on screen'],
  ])('refuses %s', (_, second, message) => expect(withPlate('layers:', steps(second))).toContain(message));
});

describe('clinical cases', () => {
  const demo = stiffBicycle;
  const withCase = (change: Partial<typeof demo> = {}) => {
    const root = broken('subjects/zz-test.yaml', null, '');
    const { records } = loadContent(join(fixtures, 'content'));
    const record = {
      ...demo, id: 'case.zz-test-one', status: 'in-review' as const,
      subjectIds: ['subject.zz-test-subject'], conceptIds: ['concept.zz-test-one'],
      objectiveIds: [records.topics[0]!.objectives[0]!.id], referenceIds: [records.references[0]!.id], ...change,
    };
    mkdirSync(join(root, 'content/cases'));
    // JSON is valid YAML.
    writeFileSync(join(root, 'content/cases/one.yaml'), JSON.stringify(record));
    return check(root).errors.join('\n');
  };

  it('accepts a complete case', () => expect(withCase()).toBe(''));
  it('refuses unknown links', () => expect(withCase({ conceptIds: ['concept.zz-test-none'] })).toContain('unknown ID'));
  it('needs a reference before publishing', () => expect(withCase({ referenceIds: [] })).toContain('needs at least one reference'));
});

describe('radiology studies', () => {
  const reference = /^id: (ref\.[\w-]+)$/m.exec(readFileSync(join(fixtures, 'content/references/source.yaml'), 'utf8'))![1]!;
  const study = `
id: study.zz-test-one
schemaVersion: 1
version: 1
status: in-review
updated: 2026-12-25
title: ZZ Test Study
description: Synthetic record.
subjectIds: [subject.zz-test-subject]
modality: ct
width: 100
height: 100
sliceAssetIds: [asset.zz-test-slice]
referenceIds: [${reference}]
findings:
  - { id: dot, label: Dot, description: A dot., slice: 1, cx: 50, cy: 50, r: 5 }
`;
  const asset = readFileSync(join(fixtures, 'content/assets', 'square.yaml'), 'utf8');
  const withStudy = (from = '', to = '', format = 'png') => {
    const root = broken('subjects/zz-test.yaml', null, '');
    mkdirSync(join(root, 'content/studies'));
    writeFileSync(join(root, 'content/studies/one.yaml'), study.replace(from, to));
    writeFileSync(join(root, 'public/images/zz-test-slice.png'), 'x');
    writeFileSync(join(root, 'content/assets/slice.yaml'), asset
      .replace('asset.zz-test-square', 'asset.zz-test-slice').replace('images/zz-test-square.svg', 'images/zz-test-slice.png')
      .replace('format: svg', `format: ${format}`).replace('bytes: 93', 'bytes: 1'));
    return check(root).errors.join('\n');
  };

  it('accepts a complete study', () => expect(withStudy()).toBe(''));
  it.each([
    ['a finding on a missing slice', 'slice: 1', 'slice: 2', 'does not exist'],
    ['a finding outside the picture', 'cx: 50', 'cx: 500', 'outside the picture'],
    ['a missing picture', '[asset.zz-test-slice]', '[asset.zz-test-none]', 'unknown ID'],
  ])('refuses %s', (_, from, to, message) => expect(withStudy(from, to)).toContain(message));
  it('refuses a drawing where a picture is needed', () => expect(withStudy('', '', 'svg')).toContain('must be a png'));
});
