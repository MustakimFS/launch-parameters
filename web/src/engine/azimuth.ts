/** Launch azimuth from a target inclination and the launch latitude. */

import { clamp, normalizeDegrees, toDegrees, toRadians } from './angles';

/** Lowest inclination reachable from a latitude without a plane change. */
export function minimumInclination(latitudeDeg: number): number {
  return Math.abs(latitudeDeg);
}

/** True when an inclination is reachable from a latitude with a direct launch. */
export function isInclinationReachable(
  inclinationDeg: number,
  latitudeDeg: number,
): boolean {
  const lower = Math.abs(latitudeDeg);
  return lower <= inclinationDeg && inclinationDeg <= 180 - lower;
}

/**
 * Launch azimuth clockwise from north, ignoring Earth rotation (degrees).
 *
 * Uses the spherical relation sin(azimuth) = cos(inclination) / cos(latitude).
 */
export function inertialAzimuth(
  inclinationDeg: number,
  latitudeDeg: number,
): number {
  if (!isInclinationReachable(inclinationDeg, latitudeDeg)) {
    throw new Error(
      `inclination ${inclinationDeg.toFixed(2)} deg is not reachable ` +
        `from latitude ${latitudeDeg.toFixed(2)} deg`,
    );
  }
  const ratio =
    Math.cos(toRadians(inclinationDeg)) / Math.cos(toRadians(latitudeDeg));
  const azimuth = toDegrees(Math.asin(clamp(ratio, -1, 1)));
  return normalizeDegrees(azimuth);
}

/** Azimuth of the descending node launch opportunity (degrees). */
export function descendingAzimuth(
  inclinationDeg: number,
  latitudeDeg: number,
): number {
  return normalizeDegrees(180 - inertialAzimuth(inclinationDeg, latitudeDeg));
}

/**
 * Flight azimuth corrected for the eastward velocity from Earth rotation.
 *
 * The vehicle already carries the eastward surface speed, so it steers along
 * a slightly different heading than the inertial azimuth.
 */
export function rotationCorrectedAzimuth(
  inclinationDeg: number,
  latitudeDeg: number,
  orbitalSpeed: number,
  rotationSpeed: number,
): number {
  const azimuth = toRadians(inertialAzimuth(inclinationDeg, latitudeDeg));
  const east = orbitalSpeed * Math.sin(azimuth) - rotationSpeed;
  const north = orbitalSpeed * Math.cos(azimuth);
  return normalizeDegrees(toDegrees(Math.atan2(east, north)));
}
