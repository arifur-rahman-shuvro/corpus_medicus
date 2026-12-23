import SimulationPanel from '../components/simulation/SimulationPanel';
import { cooling } from './cooling';

export default function CoolingDemo() {
  return <SimulationPanel sim={cooling} />;
}
