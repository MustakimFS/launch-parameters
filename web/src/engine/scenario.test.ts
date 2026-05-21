import { describe, expect, it } from 'vitest';

import { solve, type LaunchScenario } from './scenario';
import { ValidationError } from './validation';

const kennedy = {
  name: 'Kennedy Space Center',
  latitude: 28.5729,
  longitude: -80.649,
};

describe('scenario solver', () => {
  it('solves an Earth orbit scenario', () => {
    const scenario: LaunchScenario = {
      site: kennedy,
      payloadMass: 5000,
      target: { kind: 'orbit', altitude: 400000, inclination: 51.6 },
      launchEpoch: new Date(Date.UTC(2025, 9, 1)),
    };
    const result = solve(scenario);
    expect(result.totalDeltaV).toBeGreaterThan(9000);
    expect(result.totalDeltaV).toBeLessThan(11000);
    expect(result.propellant.propellantMass).toBeGreaterThan(0);
    expect(result.propellant.grossLiftoffMass).toBeGreaterThan(
      result.propellant.propellantMass,
    );
    expect(result.launchAzimuth).toBeGreaterThan(40);
    expect(result.launchAzimuth).toBeLessThan(50);
    expect(result.launchWindows).toHaveLength(4);
  });

  it('solves an interplanetary scenario', () => {
    const scenario: LaunchScenario = {
      site: { name: 'Guiana Space Centre', latitude: 5.236, longitude: -52.768 },
      payloadMass: 1200,
      target: { kind: 'planetary', planet: 'Mars' },
      launchEpoch: new Date(Date.UTC(2025, 9, 1)),
    };
    const result = solve(scenario);
    expect(result.interplanetary).toBeDefined();
    expect(result.totalDeltaV).toBeGreaterThan(11000);
    expect(result.launchWindows).toHaveLength(1);
  });

  it('rejects an unreachable inclination', () => {
    const scenario: LaunchScenario = {
      site: kennedy,
      payloadMass: 5000,
      target: { kind: 'orbit', altitude: 400000, inclination: 10 },
    };
    expect(() => solve(scenario)).toThrow(ValidationError);
  });

  it('rejects a negative payload', () => {
    const scenario: LaunchScenario = {
      site: kennedy,
      payloadMass: -100,
      target: { kind: 'orbit', altitude: 400000, inclination: 51.6 },
    };
    expect(() => solve(scenario)).toThrow(ValidationError);
  });
});
