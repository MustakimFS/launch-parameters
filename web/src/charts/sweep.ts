/** Payload sweep: how vehicle mass scales with payload mass. */

import type { GeoPoint } from '../globe/geo';
import type { MissionConfig } from '../mission/missionConfig';
import { solveMission } from '../mission/solveMission';

export interface SweepPoint {
  payloadKg: number;
  propellantKg: number;
  grossKg: number;
}

export const SWEEP_PAYLOADS = [1000, 2500, 5000, 10000, 20000, 35000];

/** Solve the mission across a range of payload masses. */
export function payloadSweep(
  point: GeoPoint,
  config: MissionConfig,
  elevationM = 0,
): SweepPoint[] {
  const points: SweepPoint[] = [];
  for (const payloadKg of SWEEP_PAYLOADS) {
    const readout = solveMission(point, { ...config, payloadKg }, elevationM);
    if (readout.ok && readout.result) {
      points.push({
        payloadKg,
        propellantKg: readout.result.propellant.propellantMass,
        grossKg: readout.result.propellant.grossLiftoffMass,
      });
    }
  }
  return points;
}
