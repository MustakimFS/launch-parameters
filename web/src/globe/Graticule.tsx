import { useMemo } from 'react';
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
  const graticule = useMemo(() => {
    const group = new THREE.Group();
    const material = new THREE.LineBasicMaterial({
      color: '#4b6574',
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
    });

    for (const points of buildGraticule()) {
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      group.add(new THREE.Line(geometry, material));
    }

    return group;
  }, []);

  return <primitive object={graticule} />;
}
