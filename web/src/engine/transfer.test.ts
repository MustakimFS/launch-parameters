import { describe, expect, it } from 'vitest';

import { EARTH_MU } from './constants';
import { orbitalRadius } from './orbits';
import { getPlanet } from './planets';
import {
  departureDeltaV,
  interplanetaryTransfer,
  nextTransferWindow,
  propagatedLongitude,
  synodicPeriod,
} from './transfer';

describe('interplanetary transfer', () => {
  const earth = getPlanet('Earth');
  const mars = getPlanet('Mars');

  it('computes the Earth to Mars synodic period', () => {
    const days =
      synodicPeriod(earth.orbitalPeriod, mars.orbitalPeriod) / 86400;
    expect(days).toBeGreaterThan(765);
    expect(days).toBeLessThan(795);
  });

  it('computes the Earth to Mars transfer', () => {
    const transfer = interplanetaryTransfer(
      earth.orbitalRadius,
      mars.orbitalRadius,
      earth.orbitalPeriod,
      mars.orbitalPeriod,
    );
    expect(transfer.heliocentricDeltaV).toBeGreaterThan(5200);
    expect(transfer.heliocentricDeltaV).toBeLessThan(6000);
    const days = transfer.transferTime / 86400;
    expect(days).toBeGreaterThan(249);
    expect(days).toBeLessThan(269);
    expect(transfer.hyperbolicExcessSpeed).toBeGreaterThan(0);
  });

  it('gives a modest departure burn', () => {
    const burn = departureDeltaV(2900, orbitalRadius(200000), EARTH_MU);
    expect(burn).toBeGreaterThan(0);
    expect(burn).toBeLessThan(5000);
  });

  it('wraps a propagated longitude into a full circle', () => {
    const longitude = propagatedLongitude(100, 31558150, 365.25);
    expect(longitude).toBeGreaterThanOrEqual(0);
    expect(longitude).toBeLessThan(360);
  });

  it('keeps the next window within the synodic period', () => {
    const period = synodicPeriod(earth.orbitalPeriod, mars.orbitalPeriod);
    const wait = nextTransferWindow(
      10,
      44,
      earth.orbitalPeriod,
      mars.orbitalPeriod,
    );
    expect(wait).toBeGreaterThanOrEqual(0);
    expect(wait).toBeLessThan(period);
  });
});
