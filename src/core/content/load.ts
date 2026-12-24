/** Reads YAML records from a content folder. A file holds one record or a list of records. */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parse } from 'yaml';
import { caseSchema, type CaseRecord } from './cases.ts';
import { questionSchema, type Question } from './questions.ts';
import { schemas, type Kind, type Records as BaseRecords } from './schema.ts';

export type Records = BaseRecords & { assessments: Question[]; cases: CaseRecord[] };
const all = { ...schemas, assessments: questionSchema, cases: caseSchema };

export interface Loaded {
  records: Records;
  /** Topic prose, keyed by the file path. */
  prose: { file: string; topicId: string | undefined; text: string }[];
  errors: string[];
}

const walk = (dir: string): string[] =>
  readdirSync(dir).sort().flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

export function loadContent(root: string): Loaded {
  const records = Object.fromEntries(Object.keys(all).map((k) => [k, []])) as unknown as Records;
  const prose: Loaded['prose'] = [];
  const errors: string[] = [];
  if (!existsSync(root)) return { records, prose, errors };
  const topicByFolder = new Map<string, string>();
  const mdx: string[] = [];

  for (const path of walk(root)) {
    const file = relative(root, path);
    const [folder = ''] = file.split(/[\\/]/);
    if (path.endsWith('.mdx')) {
      mdx.push(file);
      continue;
    }
    if (!path.endsWith('.yaml')) {
      errors.push(`${file}: unexpected file type`);
      continue;
    }
    if (!Object.hasOwn(all, folder)) {
      errors.push(`${file}: unknown content folder "${folder}"`);
      continue;
    }
    const kind = folder as Kind | 'assessments' | 'cases';
    let data: unknown;
    try {
      data = parse(readFileSync(path, 'utf8'));
    } catch (e) {
      errors.push(`${file}: invalid YAML: ${(e as Error).message.split('\n')[0]}`);
      continue;
    }
    for (const item of Array.isArray(data) ? data : [data]) {
      const result = all[kind].safeParse(item);
      if (!result.success) {
        for (const issue of result.error.issues) errors.push(`${file}: ${issue.path.join('.') || 'record'}: ${issue.message}`);
        continue;
      }
      (records[kind] as unknown[]).push(result.data);
      if (kind === 'topics') topicByFolder.set(join(file, '..'), (result.data as { id: string }).id);
    }
  }
  for (const file of mdx) {
    prose.push({ file, topicId: topicByFolder.get(join(file, '..')), text: readFileSync(join(root, file), 'utf8') });
  }
  return { records, prose, errors };
}
