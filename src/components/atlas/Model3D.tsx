import { Canvas, useThree, type ThreeEvent } from '@react-three/fiber';
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Box3, Mesh, MeshStandardMaterial, Vector3, type Object3D } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { Alternate } from '../visual/Diagram';

interface Props extends Alternate {
  url: string;
  label: string;
  onFail: () => void;
}

const start = { yaw: -0.6, pitch: 0.35, distance: 1 };
const limit = (v: number, low: number, high: number) => Math.min(Math.max(v, low), high);

/** The part an object belongs to: the nearest ancestor whose name is a part ID. */
const partOf = (object: Object3D | null, ids: string[]): string | undefined =>
  object ? (ids.includes(object.name) ? object.name : partOf(object.parent, ids)) : undefined;

const meshes = (root: Object3D) => {
  const found: Mesh[] = [];
  root.traverse((o) => void (o instanceof Mesh && found.push(o)));
  return found;
};

export default function Model3D({ url, label, shown, hidden, selected, select, onFail }: Props) {
  const [scene, setScene] = useState<{ root: Object3D; centre: Vector3; radius: number }>();
  const [turn, setTurn] = useState(start);
  const last = useRef<{ x: number; y: number } | undefined>(undefined);
  const fail = useRef(onFail);
  fail.current = onFail;

  useEffect(() => {
    let gone = false;
    let loaded: Object3D | undefined;
    new GLTFLoader().loadAsync(url).then(
      (gltf) => {
        // Each mesh gets its own material so that one part can be highlighted.
        for (const mesh of meshes(gltf.scene)) mesh.material = (mesh.material as MeshStandardMaterial).clone();
        loaded = gltf.scene;
        if (gone) return;
        const box = new Box3().setFromObject(gltf.scene);
        setScene({ root: gltf.scene, centre: box.getCenter(new Vector3()), radius: box.getSize(new Vector3()).length() / 2 });
      },
      () => !gone && fail.current(),
    );
    return () => {
      gone = true;
      for (const mesh of loaded ? meshes(loaded) : []) {
        mesh.geometry.dispose();
        (mesh.material as MeshStandardMaterial).dispose();
      }
    };
  }, [url]);

  if (scene) {
    for (const mesh of meshes(scene.root)) {
      const id = partOf(mesh, [...shown, ...hidden]);
      mesh.visible = !id || !hidden.includes(id);
      (mesh.material as MeshStandardMaterial).emissive.set(id && id === selected ? '#b45309' : '#000000');
    }
  }

  const rotate = (yaw: number, pitch: number) => setTurn((t) => ({ ...t, yaw: t.yaw + yaw, pitch: limit(t.pitch + pitch, -1.4, 1.4) }));
  const nearer = (factor: number) => setTurn((t) => ({ ...t, distance: limit(t.distance * factor, 0.5, 2) }));
  const keys = (e: KeyboardEvent) => {
    const actions: Record<string, () => void> = {
      ArrowLeft: () => rotate(-0.3, 0), ArrowRight: () => rotate(0.3, 0),
      ArrowUp: () => rotate(0, -0.3), ArrowDown: () => rotate(0, 0.3),
      '+': () => nearer(0.8), '=': () => nearer(0.8), '-': () => nearer(1.25), '0': () => setTurn(start),
    };
    const action = actions[e.key];
    if (!action) return;
    action();
    e.preventDefault();
  };
  const drag = (e: PointerEvent) => {
    if (!last.current || !e.buttons) return;
    rotate((e.clientX - last.current.x) / 100, (e.clientY - last.current.y) / 100);
    last.current = { x: e.clientX, y: e.clientY };
  };

  if (!scene) return <p>Loading the 3D view…</p>;
  const r = scene.radius;
  return (
    <>
      <div
        className="model"
        role="application"
        tabIndex={0}
        aria-roledescription="3D model"
        aria-label={`${label}. Arrow keys turn, plus and minus zoom, 0 resets.`}
        data-view={`${turn.yaw.toFixed(2)} ${turn.pitch.toFixed(2)} ${turn.distance.toFixed(2)}`}
        onKeyDown={keys}
        onPointerDown={(e) => (last.current = { x: e.clientX, y: e.clientY })}
        onPointerMove={drag}
      >
        <Canvas
          frameloop="demand"
          dpr={[1, 2]}
          camera={{ fov: 40, position: [0, 0, r * 3.2], near: r / 20, far: r * 20 }}
          onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', () => fail.current(), { once: true })}
        >
          <Distance z={r * 3.2 * turn.distance} />
          <ambientLight intensity={1.4} />
          <directionalLight position={[3, 5, 4]} intensity={1.6} />
          <group rotation={[turn.pitch, turn.yaw, 0]}>
            <primitive
              object={scene.root}
              position={[-scene.centre.x, -scene.centre.y, -scene.centre.z]}
              onClick={(e: ThreeEvent<MouseEvent>) => {
                e.stopPropagation();
                const id = e.delta < 6 ? partOf(e.object, shown) : undefined;
                if (id) select(id);
              }}
            />
          </group>
        </Canvas>
      </div>
      <div className="row" role="group" aria-label="3D view controls">
        <button type="button" onClick={() => rotate(-0.4, 0)}>Turn left</button>
        <button type="button" onClick={() => rotate(0.4, 0)}>Turn right</button>
        <button type="button" onClick={() => rotate(0, 0.3)}>Tilt down</button>
        <button type="button" onClick={() => rotate(0, -0.3)}>Tilt up</button>
        <button type="button" onClick={() => nearer(0.8)}>Closer</button>
        <button type="button" onClick={() => nearer(1.25)}>Further</button>
        <button type="button" onClick={() => setTurn(start)}>Reset view</button>
      </div>
    </>
  );
}

function Distance({ z }: { z: number }) {
  const camera = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    camera.position.z = z;
    invalidate();
  }, [camera, invalidate, z]);
  return null;
}
