/** Earth rotation effects on launch performance. */

import { toRadians } from './angles';
import { EARTH_EQUATORIAL_RADIUS, EARTH_SIDEREAL_DAY } from './constants';

/** Eastward surface speed at the equator from Earth rotation (m/s). */
export const EQUATORIAL_ROTATION_SPEED =
  (2 * Math.PI * EARTH_EQUATORIAL_RADIUS) / EARTH_SIDEREAL_DAY;

/** Eastward surface speed from Earth rotation at a given latitude (m/s). */
export function surfaceRotationSpeed(latitudeDeg: number): number {
  return EQUATORIAL_ROTATION_SPEED * Math.cos(toRadians(latitudeDeg));
}

/**
 * Velocity assist from Earth rotation along the launch direction (m/s).
 *
 * Earth rotation is purely eastward, so only the component along the launch
 * azimuth contributes. A due east launch gets the full assist, a polar launch
 * gets none, and a westward launch is penalised.
 */
export function rotationAssist(latitudeDeg: number, azimuthDeg: number): number {
  return surfaceRotationSpeed(latitudeDeg) * Math.sin(toRadians(azimuthDeg));
}
