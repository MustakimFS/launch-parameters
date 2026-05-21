import { describe, expect, it } from 'vitest';

import { launchAtPoint } from './launchAtPoint';

describe('launchAtPoint', () => {
  it('computes launch parameters for a clicked point', () => {
    const readout = launchAtPoint({ lat: 28.5, lng: -80.6 });
    expect(readout.ok).toBe(true);
    expect(readout.result).not.toBeNull();
    if (readout.result) {
      expect(readout.result.totalDeltaV).toBeGreaterThan(8000);
      expect(readout.result.totalDeltaV).toBeLessThan(12000);
      expect(readout.result.propellant.propellantMass).toBeGreaterThan(0);
      expect(readout.result.launchWindows.length).toBeGreaterThan(0);
    }
  });

  it('handles a point on the equator', () => {
    const readout = launchAtPoint({ lat: 0, lng: 10 });
    expect(readout.ok).toBe(true);
  });

  it('handles a high latitude point', () => {
    const readout = launchAtPoint({ lat: 71, lng: 25 });
    expect(readout.ok).toBe(true);
  });
});
