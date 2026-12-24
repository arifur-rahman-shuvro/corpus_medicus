import { Component, lazy, Suspense, useState, type ReactNode } from 'react';
import Diagram, { type Alternate, type DiagramModel } from '../visual/Diagram';

// Three.js is large, so it is fetched only when a learner asks for the 3D view.
const Model3D = lazy(() => import('./Model3D'));

const hasWebGL = () => {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(gl);
  } catch {
    return false;
  }
};

class Guard extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override componentDidCatch() {
    this.props.onError();
  }
  override render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function PlateViewer({ plate, model }: { plate: DiagramModel; model?: string | undefined }) {
  const [three, setThree] = useState(false);
  const [problem, setProblem] = useState<string>();
  // A new attempt needs a new error boundary.
  const [attempt, setAttempt] = useState(0);

  const show = () => {
    setProblem(undefined);
    if (three) return setThree(false);
    if (!hasWebGL()) return setProblem('This browser cannot show 3D. The picture view has the same parts.');
    setAttempt((n) => n + 1);
    setThree(true);
  };
  const fail = () => {
    setThree(false);
    setProblem('The 3D view could not be shown. Check your connection, or download this page for offline use. The picture view has the same parts.');
  };
  const view = (state: Alternate) => (
    <Guard key={attempt} onError={fail}>
      <Suspense fallback={<p>Loading the 3D view…</p>}>
        <Model3D url={model!} label={plate.title} onFail={fail} {...state} />
      </Suspense>
    </Guard>
  );

  return (
    <>
      {model && (
        <div className="row">
          <button type="button" aria-pressed={three} onClick={show}>Show 3D view</button>
        </div>
      )}
      {problem && <p className="notice warning" role="status">{problem}</p>}
      <Diagram model={plate} alternate={three ? view : undefined} />
    </>
  );
}
