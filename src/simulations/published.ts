import { join } from 'node:path';
import { loadContent } from '../core/content/load';
import { publishProblems } from './checks';
import { own, simulations } from './registry';

/** Build-time list of experiments that learners may see. A faulty one stops the build. */
export async function published() {
  const { records } = loadContent(join(process.cwd(), 'src/content'));
  const all = await Promise.all(own.map(async (name) => ({ name, sim: await simulations[name]!() })));
  const visible = all.filter(({ sim }) => sim.status !== 'draft');
  return visible.map(({ name, sim }) => {
    const problems = publishProblems(sim, name, records);
    if (problems.length) throw new Error(`${sim.id}: ${problems.join('; ')}`);
    return { name, sim, references: records.references.filter((r) => sim.referenceIds.includes(r.id)) };
  });
}
