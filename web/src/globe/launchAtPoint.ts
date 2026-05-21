/** Solve launch parameters for a point picked on the globe. */

import { solve, type ScenarioResult } from '../engine';
import type { GeoPoint } from './geo';

/** Default mission settings used until the mission controls feature lands. */
export const DEFAULT_PAYLOAD_KG = 5000;
export const DEFAULT_ALTITUDE_KM = 400;

export interface LaunchReadout {
  ok: boolean;
  result: ScenarioResult | null;
  message: string;
}

/**
 * Compute launch parameters for a clicked point. The orbit inclination
 * defaults to the lowest reachable from the point, which is its latitude.
 */
export function launchAtPoint(point: GeoPoint): LaunchReadout {
  const inclination = Math.abs(point.lat);
  try {
    const result = solve({
      site: {
        name: 'Selected location',
        latitude: point.lat,
        longitude: point.lng,
      },
      payloadMass: DEFAULT_PAYLOAD_KG,
      target: {
        kind: 'orbit',
        altitude: DEFAULT_ALTITUDE_KM * 1000,
        inclination,
      },
      launchEpoch: new Date(),
    });
    if (
      !Number.isFinite(result.totalDeltaV) ||
      !Number.isFinite(result.launchAzimuth)
    ) {
      return {
        ok: false,
        result: null,
        message: 'Launch parameters are undefined at this point.',
      };
    }
    return { ok: true, result, message: '' };
  } catch (error) {
    return {
      ok: false,
      result: null,
      message:
        error instanceof Error ? error.message : 'Unable to compute parameters.',
    };
  }
}
