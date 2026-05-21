import { describe, expect, it } from 'vitest';

import {
  EQUATORIAL_ROTATION_SPEED,
  rotationAssist,
  surfaceRotationSpeed,
} from './earth';

describe('earth rotation', () => {
  it('has an equatorial speed of about 465 m/s', () => {
    expect(EQUATORIAL_ROTATION_SPEED).toBeGreaterThan(464);
    expect(EQUATORIAL_ROTATION_SPEED).toBeLessThan(466);
  });

  it('drops the surface speed with latitude', () => {
    expect(surfaceRotationSpeed(0)).toBeCloseTo(465.1, 0);
    expect(surfaceRotationSpeed(60)).toBeCloseTo(232.5, 0);
    expect(surfaceRotationSpeed(90)).toBeCloseTo(0, 6);
  });

  it('gives the full assist for a due east launch', () => {
    expect(rotationAssist(0, 90)).toBeCloseTo(surfaceRotationSpeed(0), 6);
  });

  it('gives no assist for a polar launch', () => {
    expect(rotationAssist(28.5, 0)).toBeCloseTo(0, 6);
  });

  it('penalises a westward launch', () => {
    expect(rotationAssist(0, 270)).toBeLessThan(0);
  });
});
