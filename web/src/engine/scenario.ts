/**
 * Launch scenario model and solver.
 *
 * A LaunchScenario describes a site, a payload, a destination, and a vehicle.
 * The solver returns a ScenarioResult with the launch azimuth, the delta-v
 * budget, the propellant estimate, and the upcoming launch windows.
 */

import { inertialAzimuth, rotationCorrectedAzimuth } from './azimuth';
import { EARTH_MU } from './constants';
import { rotationAssist, surfaceRotationSpeed } from './earth';
import {
  circularVelocity,
  hohmannTransfer,
  orbitalPeriod,
  orbitalRadius,
} from './orbits';
import { getPlanet } from './planets';
import { propellantEstimate, type PropellantEstimate } from './propulsion';
import {
  departureDeltaV,
  interplanetaryTransfer,
  nextTransferWindow,
  propagatedLongitude,
  type InterplanetaryTransfer,
} from './transfer';
import {
  validateAltitude,
  validateInclination,
  validateInclinationReachable,
  validateLatitude,
  validateLongitude,
  validatePayloadMass,
  validateSpecificImpulse,
  validateStages,
  validateStructuralRatio,
} from './validation';
import { earthOrbitLaunchWindows, type LaunchWindow } from './windows';

const J2000_DATETIME = new Date(Date.UTC(2000, 0, 1, 12, 0, 0));
const MS_PER_DAY = 86400000;

export interface LaunchSite {
  name: string;
  latitude: number;
  longitude: number;
  elevation?: number;
}

export interface OrbitTarget {
  kind: 'orbit';
  altitude: number;
  inclination: number;
  raan?: number;
}

export interface PlanetaryTarget {
  kind: 'planetary';
  planet: string;
}

export type MissionTarget = OrbitTarget | PlanetaryTarget;

export interface AscentLosses {
  gravity: number;
  drag: number;
  steering: number;
}

export interface Vehicle {
  specificImpulse: number;
  structuralRatio: number;
  stages: number;
  parkingAltitude: number;
}

export interface LaunchScenario {
  site: LaunchSite;
  payloadMass: number;
  target: MissionTarget;
  vehicle?: Vehicle;
  losses?: AscentLosses;
  launchEpoch?: Date;
}

export interface ScenarioResult {
  missionType: string;
  launchAzimuth: number;
  flightAzimuth: number;
  rotationAssist: number;
  ascentDeltaV: number;
  transferDeltaV: number;
  totalDeltaV: number;
  propellant: PropellantEstimate;
  launchWindows: LaunchWindow[];
  targetOrbitSpeed?: number;
  targetOrbitPeriod?: number;
  interplanetary?: InterplanetaryTransfer;
}

export const DEFAULT_VEHICLE: Vehicle = {
  specificImpulse: 330,
  structuralRatio: 0.08,
  stages: 2,
  parkingAltitude: 200000,
};

export const DEFAULT_LOSSES: AscentLosses = {
  gravity: 1700,
  drag: 200,
  steering: 200,
};

/** Combined ascent loss (m/s). */
export function totalLosses(losses: AscentLosses): number {
  return losses.gravity + losses.drag + losses.steering;
}

// Atmospheric scale height for the elevation based drag reduction.
const DRAG_SCALE_HEIGHT_M = 8500;

/** Ascent losses with the drag term reduced for a site above sea level. */
function ascentLossTotal(losses: AscentLosses, elevationM: number): number {
  const dragFactor = Math.exp(-Math.max(elevationM, 0) / DRAG_SCALE_HEIGHT_M);
  return losses.gravity + losses.steering + losses.drag * dragFactor;
}

function validateScenario(scenario: LaunchScenario): void {
  const vehicle = scenario.vehicle ?? DEFAULT_VEHICLE;
  validateLatitude(scenario.site.latitude);
  validateLongitude(scenario.site.longitude);
  validatePayloadMass(scenario.payloadMass);
  validateSpecificImpulse(vehicle.specificImpulse);
  validateStructuralRatio(vehicle.structuralRatio);
  validateStages(vehicle.stages);
  if (scenario.target.kind === 'orbit') {
    validateAltitude(scenario.target.altitude);
    validateInclination(scenario.target.inclination);
    validateInclinationReachable(
      scenario.target.inclination,
      scenario.site.latitude,
    );
  }
}

function solveOrbit(
  scenario: LaunchScenario,
  target: OrbitTarget,
): ScenarioResult {
  const { site } = scenario;
  const vehicle = scenario.vehicle ?? DEFAULT_VEHICLE;
  const losses = scenario.losses ?? DEFAULT_LOSSES;
  const epoch = scenario.launchEpoch ?? new Date();

  const launchAzimuth = inertialAzimuth(target.inclination, site.latitude);
  const rotationSpeed = surfaceRotationSpeed(site.latitude);
  const assist = rotationAssist(site.latitude, launchAzimuth);

  const parkingAltitude = Math.min(vehicle.parkingAltitude, target.altitude);
  const parkingRadius = orbitalRadius(parkingAltitude);
  const targetRadius = orbitalRadius(target.altitude);
  const parkingSpeed = circularVelocity(parkingRadius);

  const flightAzimuth = rotationCorrectedAzimuth(
    target.inclination,
    site.latitude,
    parkingSpeed,
    rotationSpeed,
  );
  const ascentDeltaV =
    parkingSpeed + ascentLossTotal(losses, site.elevation ?? 0) - assist;

  let transferDeltaV = 0;
  if (target.altitude > parkingAltitude) {
    transferDeltaV = hohmannTransfer(parkingRadius, targetRadius).totalDeltaV;
  }
  const totalDeltaV = ascentDeltaV + transferDeltaV;

  const propellant = propellantEstimate(
    totalDeltaV,
    vehicle.specificImpulse,
    scenario.payloadMass,
    vehicle.structuralRatio,
    vehicle.stages,
  );
  const launchWindows = earthOrbitLaunchWindows(
    epoch,
    site.latitude,
    site.longitude,
    target.inclination,
    target.raan ?? 0,
  );

  return {
    missionType: 'Earth orbit',
    launchAzimuth,
    flightAzimuth,
    rotationAssist: assist,
    ascentDeltaV,
    transferDeltaV,
    totalDeltaV,
    propellant,
    launchWindows,
    targetOrbitSpeed: circularVelocity(targetRadius),
    targetOrbitPeriod: orbitalPeriod(targetRadius),
  };
}

function solvePlanetary(
  scenario: LaunchScenario,
  target: PlanetaryTarget,
): ScenarioResult {
  const { site } = scenario;
  const vehicle = scenario.vehicle ?? DEFAULT_VEHICLE;
  const losses = scenario.losses ?? DEFAULT_LOSSES;
  const epoch = scenario.launchEpoch ?? new Date();

  const earth = getPlanet('Earth');
  const destination = getPlanet(target.planet);

  const transfer = interplanetaryTransfer(
    earth.orbitalRadius,
    destination.orbitalRadius,
    earth.orbitalPeriod,
    destination.orbitalPeriod,
  );

  const parkingRadius = orbitalRadius(vehicle.parkingAltitude);
  const parkingSpeed = circularVelocity(parkingRadius);

  const launchAzimuth = 90;
  const assist = rotationAssist(site.latitude, launchAzimuth);
  const ascentDeltaV =
    parkingSpeed + ascentLossTotal(losses, site.elevation ?? 0) - assist;

  const departure = departureDeltaV(
    transfer.hyperbolicExcessSpeed,
    parkingRadius,
    EARTH_MU,
  );
  const totalDeltaV = ascentDeltaV + departure;

  const propellant = propellantEstimate(
    totalDeltaV,
    vehicle.specificImpulse,
    scenario.payloadMass,
    vehicle.structuralRatio,
    vehicle.stages,
  );

  const days =
    (epoch.getTime() - J2000_DATETIME.getTime()) / MS_PER_DAY;
  const earthLongitude = propagatedLongitude(
    earth.meanLongitudeJ2000,
    earth.orbitalPeriod,
    days,
  );
  const targetLongitude = propagatedLongitude(
    destination.meanLongitudeJ2000,
    destination.orbitalPeriod,
    days,
  );
  const currentPhase =
    (((targetLongitude - earthLongitude) % 360) + 360) % 360;
  const waitSeconds = nextTransferWindow(
    currentPhase,
    transfer.phaseAngle,
    earth.orbitalPeriod,
    destination.orbitalPeriod,
  );
  const nextWindow = new Date(epoch.getTime() + waitSeconds * 1000);

  return {
    missionType: `interplanetary transfer to ${destination.name}`,
    launchAzimuth,
    flightAzimuth: launchAzimuth,
    rotationAssist: assist,
    ascentDeltaV,
    transferDeltaV: departure,
    totalDeltaV,
    propellant,
    launchWindows: [{ time: nextWindow, crossing: 'departure' }],
    interplanetary: transfer,
  };
}

/** Compute the launch parameters for a scenario. */
export function solve(scenario: LaunchScenario): ScenarioResult {
  validateScenario(scenario);
  if (scenario.target.kind === 'orbit') {
    return solveOrbit(scenario, scenario.target);
  }
  return solvePlanetary(scenario, scenario.target);
}
