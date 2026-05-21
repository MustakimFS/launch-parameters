import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';

import { Earth } from './Earth';
import { Graticule } from './Graticule';
import { LaunchSiteMarkers } from './LaunchSiteMarkers';
import { SelectedMarker } from './SelectedMarker';
import { CityLabels, LaunchSiteLabels } from './Labels';
import { GLOBE_RADIUS, type GeoPoint } from './geo';

interface GlobeViewProps {
  selected: GeoPoint | null;
  onSelect: (point: GeoPoint) => void;
}

/** The interactive 3D globe scene. */
export function GlobeView({ selected, onSelect }: GlobeViewProps) {
  return (
    <Canvas camera={{ position: [0, 1.6, 6.2], fov: 45 }} dpr={[1, 2]}>
      <color attach="background" args={['#05070f']} />
      <ambientLight intensity={1.05} />
      <directionalLight position={[5, 3, 5]} intensity={0.8} />
      <Stars radius={90} depth={45} count={2600} factor={3} fade speed={0.4} />
      <Suspense fallback={null}>
        <Earth onSelect={onSelect} />
      </Suspense>
      <Graticule />
      <LaunchSiteMarkers onSelect={onSelect} />
      <LaunchSiteLabels />
      <CityLabels />
      {selected ? <SelectedMarker point={selected} /> : null}
      <OrbitControls
        enablePan={false}
        autoRotate={selected === null}
        autoRotateSpeed={0.12}
        minDistance={GLOBE_RADIUS * 1.6}
        maxDistance={GLOBE_RADIUS * 5}
      />
    </Canvas>
  );
}
