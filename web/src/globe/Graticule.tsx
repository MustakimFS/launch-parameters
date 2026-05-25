import { useMemo } from 'react';
import { Line } from '@react-three/drei';
import * as THREE from 'three';

import { GLOBE_RADIUS, latLngToVector3 } from './geo';

/** Build latitude and longitude reference lines just above the surface. */
function buildGraticule(): THREE.Vector3[][] {
  const radius = GLOBE_RADIUS * 1.002;
  const lines: THREE.Vector3[][] = [];

  for (let lat = -60; lat <= 60; lat += 30) {
    const ring: THREE.Vector3[] = [];
    for (let lng = -180; lng <= 180; lng += 4) {
      ring.push(latLngToVector3(lat, lng, radius));
    }
    lines.push(ring);
  }

  for (let lng = -180; lng < 180; lng += 30) {
    const meridian: THREE.Vector3[] = [];
    for (let lat = -90; lat <= 90; lat += 4) {
      meridian.push(latLngToVector3(lat, lng, radius));
    }
    lines.push(meridian);
  }

  return lines;
}

/** The latitude and longitude grid drawn over the globe. */
export function Graticule() {
  const lines = useMemo(buildGraticule, []);
  return (
    <group>
      {lines.map((points, index) => (
        <Line key={index} points={points} color="#3a3a44" lineWidth={0.6} />
      ))}
    </group>
  );
}
