import { GLOBE_RADIUS, latLngToVector3, type GeoPoint } from './geo';

interface SelectedMarkerProps {
  point: GeoPoint;
}

/** A highlighted marker at the currently selected launch site. */
export function SelectedMarker({ point }: SelectedMarkerProps) {
  const position = latLngToVector3(
    point.lat,
    point.lng,
    GLOBE_RADIUS * 1.014,
  );
  return (
    <mesh position={position}>
      <sphereGeometry args={[0.05, 18, 18]} />
      <meshBasicMaterial color="#ff7a59" />
    </mesh>
  );
}
