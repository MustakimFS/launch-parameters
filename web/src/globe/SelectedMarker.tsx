import { useMemo } from 'react';
import * as THREE from 'three';

import { GLOBE_RADIUS, latLngToVector3, type GeoPoint } from './geo';

interface SelectedMarkerProps {
  point: GeoPoint;
}

/** A pin standing on the globe surface at the selected location. */
export function SelectedMarker({ point }: SelectedMarkerProps) {
  const surface = useMemo(
    () => latLngToVector3(point.lat, point.lng, GLOBE_RADIUS),
    [point],
  );
  const quaternion = useMemo(() => {
    const normal = surface.clone().normalize();
    return new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      normal,
    );
  }, [surface]);

  return (
    <group position={surface} quaternion={quaternion}>
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.006, 0.006, 0.1, 10]} />
        <meshStandardMaterial
          color="#ffe2d6"
          emissive="#3a1a12"
          roughness={0.6}
        />
      </mesh>
      <mesh position={[0, 0.118, 0]}>
        <sphereGeometry args={[0.03, 20, 20]} />
        <meshStandardMaterial
          color="#ff7a59"
          emissive="#7a2d1c"
          roughness={0.4}
          metalness={0.1}
        />
      </mesh>
    </group>
  );
}
