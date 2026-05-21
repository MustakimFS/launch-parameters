import { useTexture } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';

import earthDayUrl from '../assets/earth-day.jpg';
import { GLOBE_RADIUS, vector3ToLatLng, type GeoPoint } from './geo';

interface EarthProps {
  onSelect: (point: GeoPoint) => void;
}

/** The Earth sphere with the NASA surface map, an atmosphere shell, and click picking. */
export function Earth({ onSelect }: EarthProps) {
  const texture = useTexture(earthDayUrl);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    onSelect(vector3ToLatLng(event.point));
  };

  return (
    <group>
      <mesh onClick={handleClick}>
        <sphereGeometry args={[GLOBE_RADIUS, 96, 96]} />
        <meshStandardMaterial map={texture} roughness={0.95} metalness={0.05} />
      </mesh>
      <mesh scale={1.16}>
        <sphereGeometry args={[GLOBE_RADIUS, 32, 32]} />
        <meshBasicMaterial
          color="#4f9cff"
          transparent
          opacity={0.12}
          side={THREE.BackSide}
        />
      </mesh>
    </group>
  );
}
