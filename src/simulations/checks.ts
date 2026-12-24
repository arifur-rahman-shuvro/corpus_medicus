import type { Records } from '../core/content/load';
import { verify, type Simulation } from '../engines/simulation';

/** Problems that must stop a build before an experiment reaches learners. */
export function publishProblems(sim: Simulation, name: string, records: Records): string[] {
  const problems = verify(sim);
  if (sim.id !== `sim.${name}`) problems.push(`ID must be "sim.${name}"`);
  const objectives = new Set(records.topics.flatMap((t) => t.objectives.map((o) => o.id)));
  const references = new Set(records.references.map((r) => r.id));
  if (!sim.objectiveIds.length) problems.push('a published experiment needs an objective');
  if (!sim.referenceIds.length) problems.push('a published experiment needs a reference');
  for (const id of sim.objectiveIds) if (!objectives.has(id)) problems.push(`unknown objective "${id}"`);
  for (const id of sim.referenceIds) if (!references.has(id)) problems.push(`unknown reference "${id}"`);
  // "reviewed" cannot be claimed until experiments can record who reviewed them.
  if (sim.status === 'reviewed') problems.push('status "reviewed" is not supported yet: no review record');
  return problems;
}
