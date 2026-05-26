import { useMemo, useRef } from 'react';
import { Text } from '@react-three/drei';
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
const FONT_SIZES: Record<PlaceTier | 'site', number> = {
  country: 13,
  region: 11,
  city: 10,
  site: 11,
};

interface LabelEntry {
  key: string;
  position: THREE.Vector3;
  normal: THREE.Vector3;
  text: string;
  kind: PlaceTier | 'site';
  color: string;
  fontWeight: number;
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
    const sites: LabelEntry[] = LAUNCH_SITES.map((site) => {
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
        kind: 'site' as const,
        color: '#ffffff',
        fontWeight: 700,
        priority: 0,
        visibleDistance: SITE_LABEL_DISTANCE,
      };
    });
    const places: LabelEntry[] = PLACES.map((place) => {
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
        kind: place.tier,
        color:
          place.tier === 'country'
            ? '#e6e6ec'
            : place.tier === 'region'
              ? '#bdbdc4'
              : '#9a9aa0',
        fontWeight:
          place.tier === 'country' ? 600 : place.tier === 'region' ? 500 : 400,
        priority,
        visibleDistance: TIER_DISTANCE[place.tier],
      };
    });
    return [...sites, ...places];
  }, []);

  const groups = useRef<(THREE.Group | null)[]>([]);
  const projected = useRef(new THREE.Vector3());

  useFrame(() => {
    const distance = camera.position.length();
    const candidates: LabelBox[] = [];

    for (let index = 0; index < labels.length; index += 1) {
      const group = groups.current[index];
      const label = labels[index];
      if (!group) {
        continue;
      }
      const facing = label.normal.dot(camera.position) / distance > 0.12;
      if (!facing || distance >= label.visibleDistance) {
        group.visible = false;
        continue;
      }
      projected.current.copy(label.position).project(camera);
      if (projected.current.z > 1) {
        group.visible = false;
        continue;
      }
      const screenX = (projected.current.x * 0.5 + 0.5) * size.width;
      const screenY = (-projected.current.y * 0.5 + 0.5) * size.height;
      const fontSize = FONT_SIZES[label.kind];
      const width = Math.max(24, label.text.length * fontSize * 0.62);
      candidates.push({
        index,
        x: screenX - width / 2,
        y: screenY - fontSize / 2,
        w: width,
        h: fontSize,
        priority: label.priority,
      });
    }

    candidates.sort((a, b) => a.priority - b.priority);
    const placed: LabelBox[] = [];
    for (const box of candidates) {
      const collides = placed.some((other) => boxesOverlap(box, other));
      const group = groups.current[box.index];
      if (group) {
        group.visible = !collides;
        group.quaternion.copy(camera.quaternion);
        const cameraDistance = group.position.distanceTo(camera.position);
        const fov =
          camera instanceof THREE.PerspectiveCamera
            ? THREE.MathUtils.degToRad(camera.fov)
            : THREE.MathUtils.degToRad(45);
        const worldPerPixel =
          (2 * Math.tan(fov / 2) * cameraDistance) / size.height;
        group.scale.setScalar(
          worldPerPixel * FONT_SIZES[labels[box.index].kind],
        );
      }
      if (!collides) {
        placed.push(box);
      }
    }
  });

  return (
    <group>
      {labels.map((label, index) => (
        <group
          key={label.key}
          ref={(element) => {
            groups.current[index] = element;
          }}
          position={label.position}
        >
          <Text
            anchorX="center"
            anchorY="middle"
            color={label.color}
            fontSize={1}
            fontWeight={label.fontWeight}
            outlineColor="#000000"
            outlineWidth={0.08}
          >
            {label.text}
          </Text>
        </group>
      ))}
    </group>
  );
}
