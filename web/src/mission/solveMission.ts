/** Solve a mission for a clicked point using the mission configuration. */

import { solve, type MissionTarget, type ScenarioResult } from '../engine';
import type { GeoPoint } from '../globe/geo';
import type { MissionConfig } from './missionConfig';

const PARKING_ALTITUDE_M = 200000;

export interface MissionReadout {
  ok: boolean;
  result: ScenarioResult | null;
  message: string;
  inclinationUsed?: number;
}

/** Build and solve a launch scenario from a point and a mission config. */
export function solveMission(
  point: GeoPoint,
  config: MissionConfig,
  elevationM = 0,
): MissionReadout {
  let target: MissionTarget;
  let inclinationUsed: number | undefined;

  if (config.destination.kind === 'orbit') {
    const minInclination = Math.abs(point.lat);
    const inclination = Math.min(
      Math.max(config.destination.inclinationDeg, minInclination),
      180 - minInclination,
    );
    inclinationUsed = inclination;
    target = {
      kind: 'orbit',
      altitude: config.destination.altitudeKm * 1000,
      inclination,
    };
  } else {
    target = { kind: 'planetary', planet: config.destination.planet };
  }

  try {
    const result = solve({
      site: {
        name: 'Selected location',
        latitude: point.lat,
        longitude: point.lng,
        elevation: elevationM,
      },
      payloadMass: config.payloadKg,
      target,
      vehicle: {
        specificImpulse: config.specificImpulse,
        structuralRatio: config.structuralRatio,
        stages: config.stages,
        parkingAltitude: PARKING_ALTITUDE_M,
      },
      launchEpoch: new Date(),
    });
    if (!Number.isFinite(result.totalDeltaV)) {
      return {
        ok: false,
        result: null,
        message: 'Launch parameters are undefined at this point.',
      };
    }
    return { ok: true, result, message: '', inclinationUsed };
  } catch (error) {
    return {
      ok: false,
      result: null,
      message:
        error instanceof Error ? error.message : 'Unable to compute the mission.',
    };
  }
}
