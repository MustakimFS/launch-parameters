import { useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

import { LAUNCH_SITES } from '../engine';
import { CITIES } from './cities';
import { GLOBE_RADIUS, latLngToVector3 } from './geo';

// City labels appear once the camera moves closer than this distance.
const CITY_LABEL_DISTANCE = GLOBE_RADIUS * 3;

interface GlobeLabelProps {
  position: THREE.Vector3;
  text: string;
  variant: 'site' | 'city';
}

function GlobeLabel({ position, text, variant }: GlobeLabelProps) {
  return (
    <Html
      position={position}
      center
      occlude
      distanceFactor={9}
      zIndexRange={[20, 0]}
      style={{ pointerEvents: 'none' }}
    >
      <span className={`globe-label globe-label-${variant}`}>{text}</span>
    </Html>
  );
}

/** Always visible name labels for the catalogued launch sites. */
export function LaunchSiteLabels() {
  return (
    <group>
      {LAUNCH_SITES.map((site) => (
        <GlobeLabel
          key={site.name}
          position={latLngToVector3(
            site.latitude,
            site.longitude,
            GLOBE_RADIUS * 1.03,
          )}
          text={site.name}
          variant="site"
        />
      ))}
    </group>
  );
}

/** Major city name labels that appear when the view is zoomed in. */
export function CityLabels() {
  const { camera } = useThree();
  const [near, setNear] = useState(false);
  const nearRef = useRef(false);

  useFrame(() => {
    const isNear = camera.position.length() < CITY_LABEL_DISTANCE;
    if (isNear !== nearRef.current) {
      nearRef.current = isNear;
      setNear(isNear);
    }
  });

  if (!near) {
    return null;
  }

  return (
    <group>
      {CITIES.map((city) => (
        <GlobeLabel
          key={city.name}
          position={latLngToVector3(city.lat, city.lng, GLOBE_RADIUS * 1.02)}
          text={city.name}
          variant="city"
        />
      ))}
    </group>
  );
}
