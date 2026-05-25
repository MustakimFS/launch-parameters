import type { ThreeEvent } from '@react-three/fiber';

import { LAUNCH_SITES } from '../engine';
import { GLOBE_RADIUS, latLngToVector3, type GeoPoint } from './geo';

interface LaunchSiteMarkersProps {
  onSelect: (point: GeoPoint) => void;
}

/** Markers for every catalogued launch site, each selectable on click. */
export function LaunchSiteMarkers({ onSelect }: LaunchSiteMarkersProps) {
  return (
    <group>
      {LAUNCH_SITES.map((site) => {
        const position = latLngToVector3(
          site.latitude,
          site.longitude,
          GLOBE_RADIUS * 1.01,
        );
        const handleClick = (event: ThreeEvent<MouseEvent>) => {
          event.stopPropagation();
          onSelect({ lat: site.latitude, lng: site.longitude });
        };
        return (
          <mesh key={site.name} position={position} onClick={handleClick}>
            <sphereGeometry args={[0.03, 14, 14]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        );
      })}
    </group>
  );
}
