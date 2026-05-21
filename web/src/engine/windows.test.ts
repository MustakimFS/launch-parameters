import { describe, expect, it } from 'vitest';

import {
  earthOrbitLaunchWindows,
  greenwichSiderealTime,
  julianDate,
} from './windows';

describe('launch windows', () => {
  it('computes the Julian date of J2000', () => {
    const moment = new Date(Date.UTC(2000, 0, 1, 12, 0, 0));
    expect(julianDate(moment)).toBeCloseTo(2451545, 6);
  });

  it('keeps sidereal time within a full circle', () => {
    const angle = greenwichSiderealTime(new Date(Date.UTC(2025, 5, 1)));
    expect(angle).toBeGreaterThanOrEqual(0);
    expect(angle).toBeLessThan(360);
  });

  it('returns launch windows in the future', () => {
    const start = new Date(Date.UTC(2025, 5, 1));
    const windows = earthOrbitLaunchWindows(
      start,
      28.5729,
      -80.649,
      51.6,
      120,
    );
    expect(windows).toHaveLength(4);
    for (const window of windows) {
      expect(window.time.getTime()).toBeGreaterThanOrEqual(start.getTime());
    }
  });

  it('throws for an unreachable inclination', () => {
    const start = new Date(Date.UTC(2025, 5, 1));
    expect(() => earthOrbitLaunchWindows(start, 60, 0, 20)).toThrow();
  });

  it('returns continuous windows for an equatorial orbit', () => {
    const start = new Date(Date.UTC(2025, 5, 1));
    const windows = earthOrbitLaunchWindows(start, 0, 10, 0);
    expect(windows.length).toBeGreaterThan(0);
    for (const window of windows) {
      expect(window.time.getTime()).toBeGreaterThanOrEqual(start.getTime());
    }
  });
});
