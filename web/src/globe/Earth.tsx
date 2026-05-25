import { useRef } from 'react';
import { useTexture } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';

import earthDayUrl from '../assets/earth-day.jpg';
import { GLOBE_RADIUS, vector3ToLatLng, type GeoPoint } from './geo';

interface EarthProps {
  onSelect: (point: GeoPoint) => void;
}

// A pointer that travels more than this many pixels is a drag, not a click.
const CLICK_THRESHOLD_PX = 6;

/** The Earth sphere with the NASA surface map, an atmosphere shell, and click picking. */
export function Earth({ onSelect }: EarthProps) {
  const texture = useTexture(earthDayUrl);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  const pointerDown = useRef<{ x: number; y: number } | null>(null);

  const handlePointerDown = (event: ThreeEvent<PointerEvent>) => {
    pointerDown.current = { x: event.clientX, y: event.clientY };
  };

  const handlePointerUp = (event: ThreeEvent<PointerEvent>) => {
    const start = pointerDown.current;
    pointerDown.current = null;
    if (!start) {
      return;
    }
    const moved = Math.hypot(event.clientX - start.x, event.clientY - start.y);
    if (moved <= CLICK_THRESHOLD_PX) {
      onSelect(vector3ToLatLng(event.point));
    }
  };

  return (
    <group>
      <mesh onPointerDown={handlePointerDown} onPointerUp={handlePointerUp}>
        <sphereGeometry args={[GLOBE_RADIUS, 96, 96]} />
        <meshStandardMaterial map={texture} roughness={0.95} metalness={0.05} />
      </mesh>
      <mesh scale={1.16}>
        <sphereGeometry args={[GLOBE_RADIUS, 32, 32]} />
        <meshBasicMaterial
          color="#b8d4ec"
          transparent
          opacity={0.22}
          side={THREE.BackSide}
        />
      </mesh>
    </group>
  );
}
