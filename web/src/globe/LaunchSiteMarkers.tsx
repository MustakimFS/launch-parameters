import { useMemo, useRef } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';

import { LAUNCH_SITES } from '../engine';
import { GLOBE_RADIUS, latLngToVector3, type GeoPoint } from './geo';

interface LaunchSiteMarkersProps {
  onSelect: (point: GeoPoint) => void;
}

const MARKER_SCREEN_RADIUS_PX = 2.8;

function screenWorldScale(
  camera: THREE.Camera,
  distance: number,
  viewportHeight: number,
) {
  if (camera instanceof THREE.PerspectiveCamera) {
    const fov = THREE.MathUtils.degToRad(camera.fov);
    return (2 * Math.tan(fov / 2) * distance) / viewportHeight;
  }

  if (camera instanceof THREE.OrthographicCamera) {
    return (camera.top - camera.bottom) / viewportHeight;
  }

  return 0.005;
}

/** Markers for every catalogued launch site, each selectable on click. */
export function LaunchSiteMarkers({ onSelect }: LaunchSiteMarkersProps) {
  const { camera, size } = useThree();
  const groups = useRef<(THREE.Group | null)[]>([]);
  const sites = useMemo(
    () =>
      LAUNCH_SITES.map((site) => ({
        site,
        position: latLngToVector3(
          site.latitude,
          site.longitude,
          GLOBE_RADIUS * 1.01,
        ),
      })),
    [],
  );

  useFrame(() => {
    for (let index = 0; index < sites.length; index += 1) {
      const group = groups.current[index];
      if (!group) {
        continue;
      }
      const distance = camera.position.distanceTo(group.position);
      group.scale.setScalar(
        screenWorldScale(camera, distance, size.height) * MARKER_SCREEN_RADIUS_PX,
      );
    }
  });

  return (
    <group>
      {sites.map(({ site, position }, index) => {
        const handleClick = (event: ThreeEvent<MouseEvent>) => {
          event.stopPropagation();
          onSelect({ lat: site.latitude, lng: site.longitude });
        };
        return (
          <group
            key={site.name}
            ref={(element) => {
              groups.current[index] = element;
            }}
            position={position}
          >
            <mesh onClick={handleClick}>
              <sphereGeometry args={[1, 14, 14]} />
              <meshBasicMaterial color="#dff5ff" />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
