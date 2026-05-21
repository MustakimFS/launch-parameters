/** Geometry for the launch trajectory and orbit drawn on the globe. */

import * as THREE from 'three';

import { GLOBE_RADIUS, latLngToVector3, type GeoPoint } from './geo';

export interface TrajectoryPlan {
  point: GeoPoint;
  altitudeKm: number;
  inclinationDeg: number;
  mode: 'orbit' | 'escape';
}

export interface OrbitFrame {
  a: THREE.Vector3;
  b: THREE.Vector3;
  radius: number;
}

/**
 * Compressed display radius for an orbit altitude in globe units. Real orbit
 * radii span a huge range, so the display is compressed to keep low and high
 * orbits both visible. The numeric results stay exact in the readout.
 */
export function orbitDisplayRadius(altitudeKm: number): number {
  return GLOBE_RADIUS + GLOBE_RADIUS * 0.32 * Math.log10(1 + altitudeKm / 120);
}

/**
 * Build the orbital plane basis for a launch point and inclination. The plane
 * passes through the launch point and is tilted to the requested inclination.
 */
export function orbitFrame(
  point: GeoPoint,
  inclinationDeg: number,
  altitudeKm: number,
): OrbitFrame {
  const p = latLngToVector3(point.lat, point.lng, 1).normalize();
  const yAxis = new THREE.Vector3(0, 1, 0);

  const u = yAxis.clone().sub(p.clone().multiplyScalar(yAxis.dot(p)));
  if (u.lengthSq() < 1e-9) {
    u.set(1, 0, 0);
  } else {
    u.normalize();
  }
  const v = new THREE.Vector3().crossVectors(p, u).normalize();

  const cosLat = Math.max(Math.cos((point.lat * Math.PI) / 180), 1e-6);
  const ratio = Math.min(
    1,
    Math.max(-1, Math.cos((inclinationDeg * Math.PI) / 180) / cosLat),
  );
  const theta = Math.acos(ratio);

  const normal = u
    .clone()
    .multiplyScalar(Math.cos(theta))
    .add(v.clone().multiplyScalar(Math.sin(theta)))
    .normalize();

  const a = p.clone();
  const b = new THREE.Vector3().crossVectors(normal, a).normalize();
  return { a, b, radius: orbitDisplayRadius(altitudeKm) };
}

/** Position on the orbit ring at a given angle. */
export function positionOnRing(frame: OrbitFrame, angle: number): THREE.Vector3 {
  return frame.a
    .clone()
    .multiplyScalar(Math.cos(angle) * frame.radius)
    .add(frame.b.clone().multiplyScalar(Math.sin(angle) * frame.radius));
}

/** Points tracing the full orbit ring. */
export function ringPoints(frame: OrbitFrame, segments = 128): THREE.Vector3[] {
  const points: THREE.Vector3[] = [];
  for (let i = 0; i <= segments; i += 1) {
    points.push(positionOnRing(frame, (i / segments) * Math.PI * 2));
  }
  return points;
}

/** Points tracing the ascent from the launch site up to the orbit. */
export function ascentPoints(
  point: GeoPoint,
  frame: OrbitFrame,
  segments = 48,
): THREE.Vector3[] {
  const p = latLngToVector3(point.lat, point.lng, 1).normalize();
  const points: THREE.Vector3[] = [];
  const turn = 0.4;
  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments;
    const radius = GLOBE_RADIUS + (frame.radius - GLOBE_RADIUS) * t;
    const angle = turn * t;
    const direction = p
      .clone()
      .multiplyScalar(Math.cos(angle))
      .add(frame.b.clone().multiplyScalar(Math.sin(angle)))
      .normalize();
    points.push(direction.multiplyScalar(radius));
  }
  return points;
}

/** Points tracing an escape path spiralling outward from a parking orbit. */
export function escapePoints(frame: OrbitFrame, segments = 72): THREE.Vector3[] {
  const points: THREE.Vector3[] = [];
  const startAngle = Math.PI;
  const sweep = Math.PI * 1.1;
  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments;
    const angle = startAngle + sweep * t;
    const radius = frame.radius + GLOBE_RADIUS * 2.5 * t * t;
    points.push(
      frame.a
        .clone()
        .multiplyScalar(Math.cos(angle) * radius)
        .add(frame.b.clone().multiplyScalar(Math.sin(angle) * radius)),
    );
  }
  return points;
}
