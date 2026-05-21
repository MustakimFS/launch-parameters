/** Mission configuration: payload, destination, and vehicle. */

import { PLANETS } from '../engine';

export type Destination =
  | { kind: 'orbit'; altitudeKm: number; inclinationDeg: number }
  | { kind: 'planet'; planet: string };

export interface MissionConfig {
  payloadKg: number;
  destination: Destination;
  specificImpulse: number;
  structuralRatio: number;
  stages: number;
}

export const DEFAULT_MISSION_CONFIG: MissionConfig = {
  payloadKg: 5000,
  destination: { kind: 'orbit', altitudeKm: 400, inclinationDeg: 51.6 },
  specificImpulse: 330,
  structuralRatio: 0.08,
  stages: 2,
};

/** Planets offered as interplanetary destinations. */
export const PLANET_OPTIONS: string[] = PLANETS.filter(
  (planet) =>
    planet.primary === 'Sun' &&
    planet.name !== 'Sun' &&
    planet.name !== 'Earth',
).map((planet) => planet.name);
