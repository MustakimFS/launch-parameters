import { useMemo, useRef } from 'react';
import { Html } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

import { LAUNCH_SITES } from '../engine';
import { GLOBE_RADIUS, latLngToVector3 } from './geo';
import { PLACES, type PlaceTier } from './places';

// Camera distance below which each tier of label becomes eligible to show.
const TIER_DISTANCE: Record<PlaceTier, number> = {
  country: 100,
  region: 6.6,
  city: 4.6,
};

const SITE_LABEL_DISTANCE = 100;
const PLACE_LABEL_RADIUS = GLOBE_RADIUS * 1.02;
const SITE_LABEL_RADIUS = GLOBE_RADIUS * 1.04;
const COLLISION_PADDING = 3;
const LABEL_HEIGHT = 15;

interface LabelEntry {
  key: string;
  position: THREE.Vector3;
  normal: THREE.Vector3;
  text: string;
  className: string;
  priority: number;
  visibleDistance: number;
}

interface LabelBox {
  index: number;
  x: number;
  y: number;
  w: number;
  h: number;
  priority: number;
}

function boxesOverlap(a: LabelBox, b: LabelBox): boolean {
  return (
    a.x < b.x + b.w + COLLISION_PADDING &&
    a.x + a.w + COLLISION_PADDING > b.x &&
    a.y < b.y + b.h + COLLISION_PADDING &&
    a.y + a.h + COLLISION_PADDING > b.y
  );
}

/**
 * Tiered country, region, city, and launch site labels. Each frame the
 * labels are projected to the screen and overlapping ones are hidden by
 * priority, so the labels thin out cleanly instead of stacking up.
 */
export function GlobeLabels() {
  const { camera, size } = useThree();

  const labels = useMemo<LabelEntry[]>(() => {
    const sites = LAUNCH_SITES.map((site) => {
      const position = latLngToVector3(
        site.latitude,
        site.longitude,
        SITE_LABEL_RADIUS,
      );
      return {
        key: `site:${site.name}`,
        position,
        normal: position.clone().normalize(),
        text: site.name,
        className: 'globe-label globe-label-site',
        priority: 0,
        visibleDistance: SITE_LABEL_DISTANCE,
      };
    });
    const places = PLACES.map((place) => {
      const position = latLngToVector3(
        place.lat,
        place.lng,
        PLACE_LABEL_RADIUS,
      );
      const priority =
        place.tier === 'country' ? 1 : place.tier === 'region' ? 2 : 3;
      return {
        key: `${place.tier}:${place.name}`,
        position,
        normal: position.clone().normalize(),
        text: place.name,
        className: `globe-label globe-label-${place.tier}`,
        priority,
        visibleDistance: TIER_DISTANCE[place.tier],
      };
    });
    return [...sites, ...places];
  }, []);

  const spans = useRef<(HTMLSpanElement | null)[]>([]);
  const widths = useRef<number[]>([]);
  const projected = useRef(new THREE.Vector3());

  useFrame(() => {
    const distance = camera.position.length();
    const candidates: LabelBox[] = [];

    for (let index = 0; index < labels.length; index += 1) {
      const span = spans.current[index];
      const label = labels[index];
      if (!span) {
        continue;
      }
      if (!widths.current[index]) {
        widths.current[index] = span.offsetWidth || 0;
      }
      const facing = label.normal.dot(camera.position) / distance > 0.12;
      if (!facing || distance >= label.visibleDistance) {
        span.style.visibility = 'hidden';
        continue;
      }
      projected.current.copy(label.position).project(camera);
      if (projected.current.z > 1) {
        span.style.visibility = 'hidden';
        continue;
      }
      const screenX = (projected.current.x * 0.5 + 0.5) * size.width;
      const screenY = (-projected.current.y * 0.5 + 0.5) * size.height;
      const width = widths.current[index] || 56;
      candidates.push({
        index,
        x: screenX - width / 2,
        y: screenY - LABEL_HEIGHT / 2,
        w: width,
        h: LABEL_HEIGHT,
        priority: label.priority,
      });
    }

    candidates.sort((a, b) => a.priority - b.priority);
    const placed: LabelBox[] = [];
    for (const box of candidates) {
      const collides = placed.some((other) => boxesOverlap(box, other));
      const span = spans.current[box.index];
      if (span) {
        span.style.visibility = collides ? 'hidden' : 'visible';
      }
      if (!collides) {
        placed.push(box);
      }
    }
  });

  return (
    <group>
      {labels.map((label, index) => (
        <Html
          key={label.key}
          position={label.position}
          center
          zIndexRange={[12, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <span
            ref={(element) => {
              spans.current[index] = element;
            }}
            className={label.className}
          >
            {label.text}
          </span>
        </Html>
      ))}
    </group>
  );
}
