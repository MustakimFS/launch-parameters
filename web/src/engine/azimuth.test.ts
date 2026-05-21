import { describe, expect, it } from 'vitest';

import {
  descendingAzimuth,
  inertialAzimuth,
  isInclinationReachable,
  minimumInclination,
  rotationCorrectedAzimuth,
} from './azimuth';

describe('launch azimuth', () => {
  it('matches the ISS launch heading from Kennedy', () => {
    expect(inertialAzimuth(51.6, 28.5729)).toBeCloseTo(45, 0);
  });

  it('launches a polar orbit due north', () => {
    expect(inertialAzimuth(90, 28.5)).toBeCloseTo(0, 6);
  });

  it('reports the minimum inclination as the latitude', () => {
    expect(minimumInclination(28.5)).toBe(28.5);
  });

  it('throws for an unreachable inclination', () => {
    expect(() => inertialAzimuth(20, 45)).toThrow();
  });

  it('reports which inclinations are reachable', () => {
    expect(isInclinationReachable(51.6, 28.5)).toBe(true);
    expect(isInclinationReachable(10, 45)).toBe(false);
  });

  it('mirrors the descending azimuth', () => {
    const ascending = inertialAzimuth(51.6, 28.5729);
    expect(descendingAzimuth(51.6, 28.5729)).toBeCloseTo(180 - ascending, 6);
  });

  it('keeps the rotation corrected azimuth in the first quadrant', () => {
    const corrected = rotationCorrectedAzimuth(51.6, 28.5729, 7800, 408);
    expect(corrected).toBeGreaterThanOrEqual(0);
    expect(corrected).toBeLessThanOrEqual(90);
  });
});
