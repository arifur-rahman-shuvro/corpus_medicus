import { useEffect, useState } from 'react';
import type { Simulation } from '../../engines/simulation';
import { simulations } from '../../simulations/registry';
import SimulationPanel from '../simulation/SimulationPanel';

export default function Lab({ name }: { name: string }) {
  const [sim, setSim] = useState<Simulation>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    simulations[name]!().then(setSim, () => setFailed(true));
  }, [name]);
  if (failed) return <p role="alert">The experiment could not be loaded. Check your connection and reload.</p>;
  return sim ? <SimulationPanel sim={sim} /> : <p className="lab-loading">Loading the experiment…</p>;
}
