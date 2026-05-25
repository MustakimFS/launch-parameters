import { useMemo, useRef } from 'react';
import { Line } from '@react-three/drei';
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
      <Line points={ascent} color="#ffd24a" lineWidth={2.4} />
      <Line points={ring} color="#9a9aa0" lineWidth={1.8} />
      {escape ? <Line points={escape} color="#ff7a59" lineWidth={2.4} /> : null}
      <mesh ref={dotRef}>
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
    </group>
  );
}
