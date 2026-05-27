import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';

import { Earth } from './Earth';
import { Graticule } from './Graticule';
import { GlobeLabels } from './Labels';
import { LaunchSiteMarkers } from './LaunchSiteMarkers';
import { SelectedMarker } from './SelectedMarker';
import { Trajectory } from './Trajectory';
import { GLOBE_RADIUS, type GeoPoint } from './geo';
import type { TrajectoryPlan } from './orbitPath';

interface GlobeViewProps {
  selected: GeoPoint | null;
  trajectory: TrajectoryPlan | null;
  onSelect: (point: GeoPoint) => void;
}

/** The interactive 3D globe scene. */
export function GlobeView({ selected, trajectory, onSelect }: GlobeViewProps) {
  return (
    <Canvas
      camera={{ position: [0, 1.6, 6.2], fov: 45 }}
      dpr={[1, 2]}
      gl={{ alpha: true, premultipliedAlpha: false, antialias: true }}
      onCreated={({ gl }) => {
        gl.setClearColor(new THREE.Color(0x000000), 0);
      }}
    >
      <ambientLight intensity={1.05} />
      <directionalLight position={[5, 3, 5]} intensity={0.8} />
      <Stars radius={90} depth={45} count={2600} factor={3} fade speed={0.4} />
      <Suspense fallback={null}>
        <Earth onSelect={onSelect} />
      </Suspense>
      <Graticule />
      <LaunchSiteMarkers onSelect={onSelect} />
      <GlobeLabels />
      {selected ? <SelectedMarker point={selected} /> : null}
      {trajectory ? <Trajectory plan={trajectory} /> : null}
      <OrbitControls
        enablePan={false}
        autoRotate={selected === null}
        autoRotateSpeed={0.12}
        minDistance={GLOBE_RADIUS * 1.6}
        maxDistance={GLOBE_RADIUS * 6}
      />
    </Canvas>
  );
}
