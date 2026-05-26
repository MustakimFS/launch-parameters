import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

import {
  ascentPoints,
  escapePoints,
  orbitFrame,
  positionOnRing,
  ringPoints,
  type TrajectoryPlan,
} from './orbitPath';

interface TrajectoryProps {
  plan: TrajectoryPlan;
}

function PathLine({
  points,
  color,
}: {
  points: THREE.Vector3[];
  color: string;
}) {
  const line = useMemo(() => {
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    });
    return new THREE.Line(geometry, material);
  }, [points, color]);

  return <primitive object={line} />;
}

/** Draws the orbit, the ascent path, and a moving vehicle marker. */
export function Trajectory({ plan }: TrajectoryProps) {
  const frame = useMemo(
    () => orbitFrame(plan.point, plan.inclinationDeg, plan.altitudeKm),
    [plan],
  );
  const ring = useMemo(() => ringPoints(frame), [frame]);
  const ascent = useMemo(() => ascentPoints(plan.point, frame), [plan, frame]);
  const escape = useMemo(
    () => (plan.mode === 'escape' ? escapePoints(frame) : null),
    [plan, frame],
  );

  const dotRef = useRef<THREE.Mesh>(null);
  const angleRef = useRef(0);

  useFrame((_, delta) => {
    angleRef.current += delta * 0.6;
    const dot = dotRef.current;
    if (dot) {
      const position = positionOnRing(frame, angleRef.current);
      dot.position.set(position.x, position.y, position.z);
    }
  });

  return (
    <group>
      <PathLine points={ascent} color="#ffd24a" />
      <PathLine points={ring} color="#b6c8d8" />
      {escape ? <PathLine points={escape} color="#ff8b6b" /> : null}
      <mesh ref={dotRef}>
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
    </group>
  );
}
