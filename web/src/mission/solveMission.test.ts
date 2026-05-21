import { describe, expect, it } from 'vitest';

import { DEFAULT_MISSION_CONFIG } from './missionConfig';
import { solveMission } from './solveMission';

describe('solveMission', () => {
  it('solves an Earth orbit mission', () => {
    const readout = solveMission({ lat: 28.5, lng: -80.6 }, DEFAULT_MISSION_CONFIG);
    expect(readout.ok).toBe(true);
    expect(readout.result?.totalDeltaV).toBeGreaterThan(8000);
  });

  it('clamps the inclination up to the launch latitude', () => {
    const readout = solveMission(
      { lat: 45, lng: 0 },
      {
        ...DEFAULT_MISSION_CONFIG,
        destination: { kind: 'orbit', altitudeKm: 400, inclinationDeg: 10 },
      },
    );
    expect(readout.ok).toBe(true);
    expect(readout.inclinationUsed).toBeGreaterThanOrEqual(45);
  });

  it('solves a planetary mission', () => {
    const readout = solveMission(
      { lat: 5, lng: 0 },
      {
        ...DEFAULT_MISSION_CONFIG,
        destination: { kind: 'planet', planet: 'Mars' },
      },
    );
    expect(readout.ok).toBe(true);
    expect(readout.result?.interplanetary).toBeDefined();
  });

  it('reports an infeasible vehicle', () => {
    const readout = solveMission(
      { lat: 5, lng: 0 },
      {
        ...DEFAULT_MISSION_CONFIG,
        destination: { kind: 'planet', planet: 'Jupiter' },
        stages: 1,
      },
    );
    expect(readout.ok).toBe(false);
  });

  it('lowers delta-v slightly for a high elevation site', () => {
    const point = { lat: 28.5, lng: -80 };
    const base = solveMission(point, DEFAULT_MISSION_CONFIG, 0);
    const high = solveMission(point, DEFAULT_MISSION_CONFIG, 3000);
    expect(base.result?.totalDeltaV ?? 0).toBeGreaterThan(
      high.result?.totalDeltaV ?? 0,
    );
  });
});
