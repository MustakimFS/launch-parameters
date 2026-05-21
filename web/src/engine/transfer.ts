/** Interplanetary Hohmann transfers and departure windows. */

import { toDegrees } from './angles';
import { SECONDS_PER_DAY, SUN_MU } from './constants';
import { circularVelocity, hohmannTransfer, visVivaVelocity } from './orbits';

/** Time between repeated alignments of two orbits (s). */
export function synodicPeriod(period1S: number, period2S: number): number {
  const rate = Math.abs(1 / period1S - 1 / period2S);
  if (rate === 0) {
    throw new Error('orbits with equal periods have no synodic period');
  }
  return 1 / rate;
}

/** Heliocentric longitude of a body on a circular orbit (degrees). */
export function propagatedLongitude(
  meanLongitudeDeg: number,
  periodS: number,
  daysSinceEpoch: number,
): number {
  const periodDays = periodS / SECONDS_PER_DAY;
  const longitude = meanLongitudeDeg + (360 * daysSinceEpoch) / periodDays;
  return ((longitude % 360) + 360) % 360;
}

/**
 * Angle the target must lead the origin at departure (degrees). A positive
 * value means the target is ahead of the origin in the direction of motion.
 */
export function transferPhaseAngle(
  originRadiusM: number,
  targetRadiusM: number,
  targetPeriodS: number,
): number {
  const transfer = hohmannTransfer(originRadiusM, targetRadiusM, SUN_MU);
  const targetRate = (2 * Math.PI) / targetPeriodS;
  return toDegrees(Math.PI - targetRate * transfer.transferTime);
}

/** Wait time until the transfer phase angle recurs (s). */
export function nextTransferWindow(
  currentPhaseDeg: number,
  requiredPhaseDeg: number,
  originPeriodS: number,
  targetPeriodS: number,
): number {
  const rate = 360 / targetPeriodS - 360 / originPeriodS;
  if (rate === 0) {
    throw new Error('orbits with equal periods never realign');
  }
  const wait = (requiredPhaseDeg - currentPhaseDeg) / rate;
  const period = synodicPeriod(originPeriodS, targetPeriodS);
  return ((wait % period) + period) % period;
}

export interface InterplanetaryTransfer {
  departureBurn: number;
  arrivalBurn: number;
  heliocentricDeltaV: number;
  transferTime: number;
  hyperbolicExcessSpeed: number;
  phaseAngle: number;
  synodicPeriod: number;
}

/** Hohmann transfer summary between two heliocentric circular orbits. */
export function interplanetaryTransfer(
  originRadiusM: number,
  targetRadiusM: number,
  originPeriodS: number,
  targetPeriodS: number,
): InterplanetaryTransfer {
  const transfer = hohmannTransfer(originRadiusM, targetRadiusM, SUN_MU);
  const originSpeed = circularVelocity(originRadiusM, SUN_MU);
  const departureSpeed = visVivaVelocity(
    originRadiusM,
    transfer.semiMajorAxis,
    SUN_MU,
  );
  return {
    departureBurn: transfer.burn1,
    arrivalBurn: transfer.burn2,
    heliocentricDeltaV: transfer.totalDeltaV,
    transferTime: transfer.transferTime,
    hyperbolicExcessSpeed: Math.abs(departureSpeed - originSpeed),
    phaseAngle: transferPhaseAngle(originRadiusM, targetRadiusM, targetPeriodS),
    synodicPeriod: synodicPeriod(originPeriodS, targetPeriodS),
  };
}

/**
 * Delta-v from a circular parking orbit onto an escape hyperbola (m/s). The
 * burn is performed deep in the gravity well, so the Oberth effect makes it
 * far cheaper than the hyperbolic excess speed alone would suggest.
 */
export function departureDeltaV(
  hyperbolicExcessSpeed: number,
  parkingRadiusM: number,
  bodyMu: number,
): number {
  const parkingSpeed = circularVelocity(parkingRadiusM, bodyMu);
  const perigeeSpeed = Math.sqrt(
    hyperbolicExcessSpeed ** 2 + (2 * bodyMu) / parkingRadiusM,
  );
  return perigeeSpeed - parkingSpeed;
}
