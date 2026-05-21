/** Two body orbital mechanics for circular and transfer orbits. */

import {
  EARTH_EQUATORIAL_RADIUS,
  EARTH_MU,
  EARTH_SIDEREAL_DAY,
} from './constants';

/** Orbital radius from an altitude above the body surface (m). */
export function orbitalRadius(
  altitudeM: number,
  bodyRadius = EARTH_EQUATORIAL_RADIUS,
): number {
  return bodyRadius + altitudeM;
}

/** Speed of a circular orbit at a given orbital radius (m/s). */
export function circularVelocity(radiusM: number, mu = EARTH_MU): number {
  if (radiusM <= 0) {
    throw new Error('orbital radius must be positive');
  }
  return Math.sqrt(mu / radiusM);
}

/** Orbital period for a given semi-major axis (s). */
export function orbitalPeriod(semiMajorAxisM: number, mu = EARTH_MU): number {
  return 2 * Math.PI * Math.sqrt(semiMajorAxisM ** 3 / mu);
}

/** Escape velocity at a given radius (m/s). */
export function escapeVelocity(radiusM: number, mu = EARTH_MU): number {
  return Math.sqrt((2 * mu) / radiusM);
}

/** Orbital speed at a radius on an orbit of a given semi-major axis (m/s). */
export function visVivaVelocity(
  radiusM: number,
  semiMajorAxisM: number,
  mu = EARTH_MU,
): number {
  return Math.sqrt(mu * (2 / radiusM - 1 / semiMajorAxisM));
}

/** Specific orbital energy for a given semi-major axis (J/kg). */
export function specificOrbitalEnergy(
  semiMajorAxisM: number,
  mu = EARTH_MU,
): number {
  return -mu / (2 * semiMajorAxisM);
}

/** Orbital radius of a geostationary orbit (m). */
export function geostationaryRadius(
  mu = EARTH_MU,
  rotationPeriod = EARTH_SIDEREAL_DAY,
): number {
  return Math.cbrt((mu * rotationPeriod ** 2) / (4 * Math.PI ** 2));
}

export interface HohmannTransfer {
  burn1: number;
  burn2: number;
  totalDeltaV: number;
  transferTime: number;
  semiMajorAxis: number;
}

/**
 * Two burn Hohmann transfer between coplanar circular orbits. Works for
 * raising or lowering an orbit.
 */
export function hohmannTransfer(
  radius1M: number,
  radius2M: number,
  mu = EARTH_MU,
): HohmannTransfer {
  if (radius1M <= 0 || radius2M <= 0) {
    throw new Error('orbital radii must be positive');
  }
  const semiMajorAxis = (radius1M + radius2M) / 2;
  const speed1 = circularVelocity(radius1M, mu);
  const speed2 = circularVelocity(radius2M, mu);
  const speedAt1 = visVivaVelocity(radius1M, semiMajorAxis, mu);
  const speedAt2 = visVivaVelocity(radius2M, semiMajorAxis, mu);
  const burn1 = Math.abs(speedAt1 - speed1);
  const burn2 = Math.abs(speed2 - speedAt2);
  return {
    burn1,
    burn2,
    totalDeltaV: burn1 + burn2,
    transferTime: Math.PI * Math.sqrt(semiMajorAxis ** 3 / mu),
    semiMajorAxis,
  };
}
