import { useMemo, useRef } from 'react';
import { Html } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

import { LAUNCH_SITES } from '../engine';
import { GLOBE_RADIUS, latLngToVector3 } from './geo';
import { PLACES, type PlaceTier } from './places';

// Camera distance below which each tier of label becomes visible. Country
// labels are effectively always shown; finer tiers appear as the view zooms.
const TIER_DISTANCE: Record<PlaceTier, number> = {
  country: 100,
  region: 6.6,
  city: 4.6,
};

const SITE_LABEL_DISTANCE = 100;
const PLACE_LABEL_RADIUS = GLOBE_RADIUS * 1.02;
const SITE_LABEL_RADIUS = GLOBE_RADIUS * 1.04;

interface LabelProps {
  position: THREE.Vector3;
  text: string;
  className: string;
  visibleDistance: number;
}

/**
 * A name label fixed to a point on the globe. It keeps a constant screen
 * size and hides when it faces away from the camera or the view is too far
 * out for its tier.
 */
function Label({ position, text, className, visibleDistance }: LabelProps) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const { camera } = useThree();
  const normal = useMemo(() => position.clone().normalize(), [position]);

  useFrame(() => {
    const span = spanRef.current;
    if (!span) {
      return;
    }
    const distance = camera.position.length();
    const facing = normal.dot(camera.position) / distance > 0.12;
    span.style.visibility =
      facing && distance < visibleDistance ? 'visible' : 'hidden';
  });

  return (
    <Html position={position} center style={{ pointerEvents: 'none' }}>
      <span ref={spanRef} className={className}>
        {text}
      </span>
    </Html>
  );
}

/** Tiered country, region, and city labels plus launch site labels. */
export function GlobeLabels() {
  const placeLabels = useMemo(
    () =>
      PLACES.map((place) => ({
        key: `${place.tier}:${place.name}`,
        position: latLngToVector3(place.lat, place.lng, PLACE_LABEL_RADIUS),
        text: place.name,
        className: `globe-label globe-label-${place.tier}`,
        visibleDistance: TIER_DISTANCE[place.tier],
      })),
    [],
  );
  const siteLabels = useMemo(
    () =>
      LAUNCH_SITES.map((site) => ({
        key: site.name,
        position: latLngToVector3(
          site.latitude,
          site.longitude,
          SITE_LABEL_RADIUS,
        ),
        text: site.name,
      })),
    [],
  );

  return (
    <group>
      {placeLabels.map((label) => (
        <Label
          key={label.key}
          position={label.position}
          text={label.text}
          className={label.className}
          visibleDistance={label.visibleDistance}
        />
      ))}
      {siteLabels.map((label) => (
        <Label
          key={label.key}
          position={label.position}
          text={label.text}
          className="globe-label globe-label-site"
          visibleDistance={SITE_LABEL_DISTANCE}
        />
      ))}
    </group>
  );
}
