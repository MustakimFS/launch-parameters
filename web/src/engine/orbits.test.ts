import { describe, expect, it } from 'vitest';

import { EARTH_EQUATORIAL_RADIUS } from './constants';
import {
  circularVelocity,
  escapeVelocity,
  geostationaryRadius,
  hohmannTransfer,
  orbitalPeriod,
  orbitalRadius,
} from './orbits';

describe('orbital mechanics', () => {
  it('puts low orbit velocity near 7.67 km/s', () => {
    const speed = circularVelocity(orbitalRadius(400000));
    expect(speed).toBeGreaterThan(7600);
    expect(speed).toBeLessThan(7740);
  });

  it('puts surface escape velocity near 11.2 km/s', () => {
    const speed = escapeVelocity(EARTH_EQUATORIAL_RADIUS);
    expect(speed).toBeGreaterThan(11100);
    expect(speed).toBeLessThan(11250);
  });

  it('places the geostationary radius near 42164 km', () => {
    expect(geostationaryRadius()).toBeGreaterThan(4.214e7);
    expect(geostationaryRadius()).toBeLessThan(4.219e7);
  });

  it('matches the geostationary period to a sidereal day', () => {
    expect(orbitalPeriod(geostationaryRadius())).toBeCloseTo(86164, 0);
  });

  it('raises an orbit with a Hohmann transfer', () => {
    const transfer = hohmannTransfer(orbitalRadius(200000), geostationaryRadius());
    expect(transfer.totalDeltaV).toBeGreaterThan(3750);
    expect(transfer.totalDeltaV).toBeLessThan(4050);
    expect(transfer.transferTime).toBeGreaterThan(0);
  });
});
