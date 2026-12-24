/** Every experiment is a `<name>.sim.ts` file with the ID `sim.<name>`; adding the file is enough. */
import type { Simulation } from '../engines/simulation';

const modules = import.meta.glob<{ default: Simulation }>(['./*.sim.ts', '../demo/*.sim.ts']);
const name = (path: string) => path.slice(path.lastIndexOf('/') + 1, -'.sim.ts'.length);

export const simulations: Record<string, () => Promise<Simulation>> = Object.fromEntries(
  Object.entries(modules).map(([path, load]) => [name(path), () => load().then((m) => m.default)]),
);

/** Real experiments only; demos live outside this folder. */
export const own = Object.keys(import.meta.glob('./*.sim.ts')).map(name);
